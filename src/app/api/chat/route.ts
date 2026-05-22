import { NextRequest } from "next/server";
import { parseParamsFromResponse, buildMessages } from "@/lib/agent/nodes/classifyIntent";
import { getLLMClient, getLLMModel } from "@/lib/agent/llm";
import { REFINEMENT_PROMPT } from "@/lib/agent/prompts/refinement";

interface TripState {
  title?: string;
  destination?: string;
  startDate?: string;
  endDate?: string;
  budget?: number;
  cards?: Array<Record<string, unknown>>;
  links?: Array<Record<string, unknown>>;
}

export async function POST(request: NextRequest) {
  const { message, history, tripState } = await request.json() as {
    message: string;
    history: Array<{ role: string; content: string }>;
    tripState?: TripState;
  };

  if (!message || typeof message !== "string") {
    return new Response(JSON.stringify({ error: "message is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const cleanHistory: Array<{ role: "user" | "assistant"; content: string }> =
    Array.isArray(history)
      ? history
          .filter(
            (m): m is { role: "user" | "assistant"; content: string } =>
              m &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.content === "string",
          )
          .map((m) => ({ role: m.role, content: m.content }))
      : [];

  const hasTrip = tripState && Array.isArray(tripState.cards) && tripState.cards.length > 0;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: object) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      try {
        const openai = getLLMClient();
        const model = getLLMModel();
        const messages = buildMessages(message, cleanHistory);

        // Step 1: streaming chat completion
        const completion = await openai.chat.completions.create({
          model,
          messages: messages as Array<{ role: "system" | "user"; content: string }>,
          stream: true,
        });

        let fullResponse = "";

        for await (const chunk of completion) {
          const delta = chunk.choices[0]?.delta?.content ?? "";
          if (delta) {
            fullResponse += delta;
            send({ type: "text", content: delta });
          }
        }

        // Step 2: detect intent — new plan vs refinement
        const params = parseParamsFromResponse(fullResponse);
        if (params) {
          send({ type: "param_card", params });
        }

        const hasAllParams = !!(
          params?.destination &&
          params?.startDate &&
          params?.endDate &&
          params?.budget
        );

        // New trip request = all params present AND (no existing trip OR different destination/dates)
        const isNewTripRequest =
          hasAllParams &&
          (!hasTrip ||
            !tripState?.destination ||
            params!.destination !== tripState.destination ||
            params!.startDate !== tripState.startDate);

        // ---- REFINEMENT PATH ----
        if (hasTrip && !isNewTripRequest) {
          const currentPlanJson = JSON.stringify({
            title: tripState.title,
            destination: tripState.destination,
            startDate: tripState.startDate,
            endDate: tripState.endDate,
            budget: tripState.budget,
            cards: tripState.cards,
            links: tripState.links,
          });

          const refinementPrompt = REFINEMENT_PROMPT
            .replace("{currentPlan}", currentPlanJson)
            .replace("{userRequest}", message);

          const refCompletion = await openai.chat.completions.create({
            model,
            messages: [{ role: "user", content: refinementPrompt }],
            response_format: { type: "json_object" },
          });

          const refJson = refCompletion.choices[0]?.message?.content ?? "{}";
          const refData = JSON.parse(refJson);

          const responseText: string = refData.response ?? "已更新行程。";
          const plan: Record<string, unknown> = refData.plan ?? refData;

          const refTripId = crypto.randomUUID();
          const refCards = (plan.cards as Array<Record<string, unknown>> ?? []).map(
            (c: Record<string, unknown>, i: number) => ({
              id: crypto.randomUUID(),
              tripPlanId: refTripId,
              title: c.title ?? `行程 ${i + 1}`,
              category: c.category ?? "other",
              dayIndex: (c.dayIndex as number) ?? 0,
              daySpan: (c.daySpan as number) ?? 1,
              startHour: (c.startHour as number) ?? 9,
              startMinute: (c.startMinute as number) ?? 0,
              durationMinutes: (c.durationMinutes as number) ?? 60,
              location: (c.location as string) ?? "",
              description: (c.description as string) ?? "",
              cost: (c.cost as number) ?? 0,
              notes: "",
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }),
          );

          const refLinks = (plan.links as Array<Record<string, unknown>> ?? []).map(
            (l: Record<string, unknown>) => ({
              id: crypto.randomUUID(),
              tripPlanId: refTripId,
              fromCardId: refCards[l.fromIndex as number]?.id ?? "",
              toCardId: refCards[l.toIndex as number]?.id ?? "",
            }),
          ).filter(
            (l: { fromCardId: string; toCardId: string }) =>
              l.fromCardId && l.toCardId,
          );

          send({ type: "text", content: "\n\n" + responseText });

          send({
            type: "plan_data",
            trip: {
              id: refTripId,
              title: (plan.title as string) ?? (tripState.title as string) ?? "旅行计划",
              destination: (plan.destination as string) ?? (tripState.destination as string) ?? "",
              startDate: (plan.startDate as string) ?? (tripState.startDate as string) ?? "",
              endDate: (plan.endDate as string) ?? (tripState.endDate as string) ?? "",
              budget: (plan.budget as number) ?? (tripState.budget as number) ?? 0,
              cards: refCards,
              links: refLinks,
            },
          });

          send({ type: "done" });
          return;
        }

        // ---- NEW-PLAN PATH ----
        if (hasAllParams || isNewTripRequest) {
          const planParams = params ?? tripState ?? {};

          const startDate = (planParams.destination !== tripState?.destination
            ? planParams.startDate
            : planParams.startDate) as string;
          const endDate = (planParams.endDate) as string;
          const totalDays = Math.max(
            (new Date(endDate).getTime() - new Date(startDate).getTime()) /
              (1000 * 60 * 60 * 24) +
              1,
            1,
          );

          const planningPrompt = PLANNING_PROMPT.replace(
            "{destination}",
            (planParams.destination as string) ?? "",
          )
            .replace("{startDate}", startDate)
            .replace("{endDate}", endDate)
            .replace("{totalDays}", String(totalDays))
            .replace("{budget}", String(planParams.budget ?? 0))
            .replace(
              "{preferences}",
              ((planParams.preferences as string[]) ?? []).join("、") || "无特殊偏好",
            )
            .replace("{travelers}", String(planParams.travelers ?? 1));

          const planCompletion = await openai.chat.completions.create({
            model,
            messages: [{ role: "user", content: planningPrompt }],
            response_format: { type: "json_object" },
          });

          const planJson = planCompletion.choices[0]?.message?.content ?? "{}";
          const raw = JSON.parse(planJson);

          const planTripId = crypto.randomUUID();
          const planCards = (raw.cards ?? []).map(
            (c: Record<string, unknown>, i: number) => ({
              id: crypto.randomUUID(),
              tripPlanId: planTripId,
              title: c.title ?? `行程 ${i + 1}`,
              category: c.category ?? "other",
              dayIndex: (c.dayIndex as number) ?? 0,
              daySpan: 1,
              startHour: (c.startHour as number) ?? 9,
              startMinute: (c.startMinute as number) ?? 0,
              durationMinutes: (c.durationMinutes as number) ?? 60,
              location: (c.location as string) ?? "",
              description: (c.description as string) ?? "",
              cost: (c.cost as number) ?? 0,
              notes: "",
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }),
          );

          const planLinks = (raw.links ?? []).map((l: Record<string, unknown>) => ({
            id: crypto.randomUUID(),
            tripPlanId: planTripId,
            fromCardId: planCards[l.fromIndex as number]?.id ?? "",
            toCardId: planCards[l.toIndex as number]?.id ?? "",
          })).filter(
            (l: { fromCardId: string; toCardId: string }) =>
              l.fromCardId && l.toCardId,
          );

          send({
            type: "plan_data",
            trip: {
              id: planTripId,
              title: raw.title ?? "旅行计划",
              destination: raw.destination ?? (planParams.destination as string),
              startDate: raw.startDate ?? startDate,
              endDate: raw.endDate ?? endDate,
              budget: raw.budget ?? (planParams.budget as number),
              cards: planCards,
              links: planLinks,
            },
          });

          send({
            type: "text",
            content: `\n\n已为你规划好 ${totalDays} 天行程，共 ${planCards.length} 个行程点，你可以在时间线中自由调整。`,
          });
        }

        send({ type: "done" });
      } catch (error) {
        send({
          type: "error",
          message: error instanceof Error ? error.message : "服务暂时不可用",
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

const PLANNING_PROMPT = `你是一个资深的旅行规划师。请根据以下信息生成一份详细的旅行计划。

目的地：{destination}
日期：{startDate} 至 {endDate}（共 {totalDays} 天）
预算：¥{budget}
偏好：{preferences}
人数：{travelers}人

## 要求
1. 每天安排3-5个行程点，包含交通、景点、餐饮、住宿
2. 行程时间不冲突，合理安排交通衔接
3. 总花费控制在预算的80-90%
4. 必须输出严格的JSON格式，不包含任何额外文本或markdown代码块

## 输出格式
{
  "title": "旅行计划标题",
  "destination": "目的地",
  "startDate": "开始日期",
  "endDate": "结束日期",
  "budget": 预算数字,
  "cards": [
    {
      "title": "行程标题",
      "category": "transport|sightseeing|dining|accommodation|shopping|other",
      "dayIndex": 0,
      "startHour": 9,
      "startMinute": 0,
      "durationMinutes": 120,
      "location": "地点名称",
      "description": "简短描述",
      "cost": 预估花费
    }
  ],
  "links": [
    {"fromIndex": 0, "toIndex": 1}
  ]
}

links中的fromIndex和toIndex对应cards数组的索引。只链接有先后关系的行程点。`;

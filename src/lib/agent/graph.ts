import { StateGraph, END } from "@langchain/langgraph";
import { TravelAgentState } from "./state";

type State = typeof TravelAgentState.State;

async function chatbotNode(state: State): Promise<Partial<State>> {
  const lastMessage = state.messages[state.messages.length - 1] ?? "";
  const { parseParamsFromResponse, stripParamsBlock, buildMessages, hasAllParams } =
    await import("./nodes/classifyIntent");
  const { OpenAI } = await import("openai");

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const messages = buildMessages(lastMessage);

  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL ?? "gpt-4o",
    messages: messages as Array<{ role: "system" | "user"; content: string }>,
  });

  const fullResponse = completion.choices[0]?.message?.content ?? "";
  const params = parseParamsFromResponse(fullResponse);
  const cleanText = stripParamsBlock(fullResponse);

  if (params) {
    return {
      responseText: cleanText,
      destination: params.destination as string | null,
      startDate: params.startDate as string | null,
      endDate: params.endDate as string | null,
      budget: params.budget as number | null,
      travelers: params.travelers as number | undefined ?? 1,
      preferences: params.preferences as string[] | undefined ?? [],
      stage: hasAllParams({
        destination: params.destination as string | null,
        startDate: params.startDate as string | null,
        endDate: params.endDate as string | null,
        budget: params.budget as number | null,
      })
        ? "planning"
        : "collecting",
    };
  }

  return { responseText: cleanText, stage: "idle" };
}

async function planningNode(state: State): Promise<Partial<State>> {
  const { PLANNING_PROMPT } = await import("./prompts/planning");
  const { formatPlanOutput } = await import("./nodes/generatePlan");
  const { OpenAI } = await import("openai");
  const { default: dayjs } = await import("dayjs");

  const start = dayjs(state.startDate);
  const end = dayjs(state.endDate);
  const totalDays = Math.max(end.diff(start, "day") + 1, 1);

  const prompt = PLANNING_PROMPT.replace("{destination}", state.destination ?? "")
    .replace("{startDate}", state.startDate ?? "")
    .replace("{endDate}", state.endDate ?? "")
    .replace("{totalDays}", String(totalDays))
    .replace("{budget}", String(state.budget ?? 0))
    .replace("{preferences}", (state.preferences ?? []).join("、") || "无特殊偏好")
    .replace("{travelers}", String(state.travelers));

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL ?? "gpt-4o",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
  });

  const rawJson = completion.choices[0]?.message?.content ?? "{}";
  const raw = JSON.parse(rawJson);
  const tripPlanId = crypto.randomUUID();

  const formatted = formatPlanOutput(raw, tripPlanId);

  return {
    responseText: `已为你规划好 ${totalDays} 天行程，共 ${formatted.cards.length} 个行程点。`,
    planData: formatted,
    stage: "reviewing",
  };
}

async function refinementNode(state: State): Promise<Partial<State>> {
  const { REFINEMENT_PROMPT } = await import("./prompts/refinement");
  const { OpenAI } = await import("openai");

  const lastMessage = state.messages[state.messages.length - 1] ?? "";
  const currentPlan = JSON.stringify(state.planData);
  const prompt = REFINEMENT_PROMPT.replace("{currentPlan}", currentPlan).replace(
    "{userRequest}",
    lastMessage,
  );

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL ?? "gpt-4o",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
  });

  const rawJson = completion.choices[0]?.message?.content ?? "{}";
  const result = JSON.parse(rawJson);

  return {
    responseText: result.response ?? "已根据你的要求调整行程。",
    planData: result.plan ?? state.planData,
    stage: "reviewing",
  };
}

function routeAfterChatbot(state: State): "planning" | "chatbot" | typeof END {
  if (state.stage === "planning") return "planning";
  return END;
}

function routeAfterPlanning(state: State): "chatbot" | "refinement" | typeof END {
  return END;
}

const workflow = new StateGraph(TravelAgentState)
  .addNode("chatbot", chatbotNode)
  .addNode("planning", planningNode)
  .addNode("refinement", refinementNode)
  .addEdge("__start__", "chatbot")
  .addConditionalEdges("chatbot", routeAfterChatbot)
  .addConditionalEdges("planning", routeAfterPlanning)
  .addEdge("refinement", END);

export const travelGraph = workflow.compile();

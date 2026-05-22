import { SYSTEM_PROMPT } from "../prompts/system";

const PARAM_PATTERN = /```params\n([\s\S]*?)\n```/;

export function parseParamsFromResponse(text: string): Record<string, unknown> | null {
  const match = text.match(PARAM_PATTERN);
  if (!match) return null;

  try {
    return JSON.parse(match[1]);
  } catch {
    return null;
  }
}

export function stripParamsBlock(text: string): string {
  return text.replace(PARAM_PATTERN, "").trim();
}

export interface HistoryMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export function buildMessages(
  userMessage: string,
  history: HistoryMessage[] = [],
): Array<{ role: string; content: string }> {
  const trimmed = history
    .filter((m) => m.content && m.content.trim().length > 0)
    .filter((m) => m.role === "user" || m.role === "assistant")
    .slice(-20);
  return [
    { role: "system", content: SYSTEM_PROMPT },
    ...trimmed,
    { role: "user", content: userMessage },
  ];
}

export function hasAllParams(params: {
  destination: string | null;
  startDate: string | null;
  endDate: string | null;
  budget: number | null;
}): boolean {
  return !!(params.destination && params.startDate && params.endDate && params.budget);
}

export function missingParamFields(params: {
  destination: string | null;
  startDate: string | null;
  endDate: string | null;
  budget: number | null;
}): string[] {
  const fields: string[] = [];
  if (!params.destination) fields.push("目的地");
  if (!params.startDate) fields.push("出发日期");
  if (!params.endDate) fields.push("返回日期");
  if (!params.budget) fields.push("预算");
  return fields;
}

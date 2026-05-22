import { OpenAI } from "openai";

export function getLLMClient(): OpenAI {
  const deepseekKey = process.env.DEEPSEEK_API_KEY;
  if (deepseekKey) {
    return new OpenAI({
      apiKey: deepseekKey,
      baseURL: process.env.LLM_BASE_URL ?? "https://api.deepseek.com/v1",
    });
  }

  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: process.env.LLM_BASE_URL,
  });
}

export function getLLMModel(): string {
  if (process.env.LLM_MODEL) return process.env.LLM_MODEL;
  if (process.env.DEEPSEEK_API_KEY) return "deepseek-chat";
  return process.env.OPENAI_MODEL ?? "gpt-4o";
}

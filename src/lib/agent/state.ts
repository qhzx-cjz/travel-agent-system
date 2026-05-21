import { Annotation } from "@langchain/langgraph";

export const TravelAgentState = Annotation.Root({
  messages: Annotation<string[]>({
    reducer: (existing, update) => existing.concat(update),
    default: () => [],
  }),
  stage: Annotation<"idle" | "collecting" | "planning" | "reviewing" | "refining">({
    reducer: (_, update) => update,
    default: () => "idle",
  }),
  destination: Annotation<string | null>({
    reducer: (_, update) => update,
    default: () => null,
  }),
  startDate: Annotation<string | null>({
    reducer: (_, update) => update,
    default: () => null,
  }),
  endDate: Annotation<string | null>({
    reducer: (_, update) => update,
    default: () => null,
  }),
  budget: Annotation<number | null>({
    reducer: (_, update) => update,
    default: () => null,
  }),
  travelers: Annotation<number>({
    reducer: (_, update) => update,
    default: () => 1,
  }),
  preferences: Annotation<string[]>({
    reducer: (_, update) => update,
    default: () => [],
  }),
  responseText: Annotation<string>({
    reducer: (_, update) => update,
    default: () => "",
  }),
  planData: Annotation<object | null>({
    reducer: (_, update) => update,
    default: () => null,
  }),
});

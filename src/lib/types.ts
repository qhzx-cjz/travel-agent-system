export type CardCategory =
  | "transport"
  | "sightseeing"
  | "dining"
  | "accommodation"
  | "shopping"
  | "other";

export interface TravelCard {
  id: string;
  tripPlanId: string;
  title: string;
  category: CardCategory;
  dayIndex: number;
  daySpan: number;
  startHour: number;
  startMinute: number;
  durationMinutes: number;
  location: string;
  description: string;
  cost: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CardLink {
  id: string;
  tripPlanId: string;
  fromCardId: string;
  toCardId: string;
}

export interface TripPlan {
  id: string;
  userId: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  budget: number;
  cards: TravelCard[];
  links: CardLink[];
  createdAt: string;
  updatedAt: string;
}

export type ChatMessageType = "text" | "param_card" | "plan_summary";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  type: ChatMessageType;
  metadata?: Record<string, unknown>;
  timestamp: number;
}

export interface HistorySnapshot {
  cards: TravelCard[];
  links: CardLink[];
}

export interface TripSummary {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  budget: number;
  cardCount?: number;
  updatedAt: string;
}

export interface TripParams {
  destination: string | null;
  startDate: string | null;
  endDate: string | null;
  budget: number | null;
  travelers: number;
  preferences: string[];
}

export const CATEGORY_LABELS: Record<CardCategory, string> = {
  transport: "交通",
  sightseeing: "景点",
  dining: "餐饮",
  accommodation: "住宿",
  shopping: "购物",
  other: "其他",
};

export const STACK_PRIORITY: CardCategory[] = [
  "transport",
  "accommodation",
  "sightseeing",
  "dining",
  "shopping",
  "other",
];

export const COLUMN_WIDTH = 400;
export const DAY_HOURS_VISIBLE = 20;
export const HOUR_WIDTH = COLUMN_WIDTH / DAY_HOURS_VISIBLE;
export const CARD_MIN_WIDTH = 36;
export const CARD_DEFAULT_HEIGHT = 56;
export const CARD_ROW_GAP = 10;
export const CROSS_DAY_THRESHOLD = 0.2;

export const DENSITY_FULL_MIN = 100;
export const DENSITY_MEDIUM_MIN = 40;

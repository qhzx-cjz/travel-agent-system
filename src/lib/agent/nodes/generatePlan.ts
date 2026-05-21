import type { TravelCard, CardLink } from "@/lib/types";

interface PlanOutput {
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  cards: Array<{
    title: string;
    category: string;
    dayIndex: number;
    startHour: number;
    startMinute: number;
    durationMinutes: number;
    location: string;
    description: string;
    cost: number;
  }>;
  links: Array<{ fromIndex: number; toIndex: number }>;
}

interface FormattedPlan {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  cards: TravelCard[];
  links: CardLink[];
}

export function formatPlanOutput(
  raw: PlanOutput,
  tripPlanId: string,
): FormattedPlan {
  const cards: TravelCard[] = raw.cards.map((c, i) => ({
    id: crypto.randomUUID(),
    tripPlanId,
    title: c.title,
    category: c.category as TravelCard["category"],
    dayIndex: c.dayIndex,
    daySpan: 1,
    startHour: c.startHour,
    startMinute: c.startMinute,
    durationMinutes: c.durationMinutes,
    location: c.location ?? "",
    description: c.description ?? "",
    cost: c.cost ?? 0,
    notes: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));

  const links: CardLink[] = (raw.links ?? []).map((l) => ({
    id: crypto.randomUUID(),
    tripPlanId,
    fromCardId: cards[l.fromIndex]?.id ?? "",
    toCardId: cards[l.toIndex]?.id ?? "",
  })).filter((l) => l.fromCardId && l.toCardId);

  return {
    id: tripPlanId,
    title: raw.title,
    destination: raw.destination,
    startDate: raw.startDate,
    endDate: raw.endDate,
    budget: raw.budget,
    cards,
    links,
  };
}

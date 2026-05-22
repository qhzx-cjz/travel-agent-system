import { STACK_PRIORITY } from "@/lib/types";
import type { TravelCard, CardCategory } from "@/lib/types";

interface ActiveEntry {
  cardId: string;
  endMinutes: number;
  rowIndex: number;
}

function categoryRank(category: CardCategory): number {
  const idx = STACK_PRIORITY.indexOf(category);
  return idx === -1 ? STACK_PRIORITY.length : idx;
}

function getStartMinutes(card: TravelCard): number {
  return card.startHour * 60 + card.startMinute;
}

function getEndMinutes(card: TravelCard): number {
  return getStartMinutes(card) + card.durationMinutes;
}

export function computeStackRows(
  cards: TravelCard[],
): { rows: Map<string, number>; rowCount: number } {
  if (cards.length === 0) {
    return { rows: new Map(), rowCount: 0 };
  }

  const sorted = [...cards].sort((a, b) => {
    const sa = getStartMinutes(a);
    const sb = getStartMinutes(b);
    if (sa !== sb) return sa - sb;
    const pa = categoryRank(a.category);
    const pb = categoryRank(b.category);
    if (pa !== pb) return pa - pb;
    if (a.durationMinutes !== b.durationMinutes) {
      return a.durationMinutes - b.durationMinutes;
    }
    return a.id.localeCompare(b.id);
  });

  const rows = new Map<string, number>();
  const active: ActiveEntry[] = [];
  const freeRows: number[] = [];
  let maxRow = 0;

  for (const card of sorted) {
    const startMin = getStartMinutes(card);

    for (let i = active.length - 1; i >= 0; i--) {
      if (active[i].endMinutes <= startMin) {
        freeRows.push(active[i].rowIndex);
        active.splice(i, 1);
      }
    }
    freeRows.sort((a, b) => a - b);

    let row: number;
    if (freeRows.length > 0) {
      row = freeRows.shift() as number;
    } else {
      row = active.length === 0 ? 0 : maxRow + 1;
    }
    if (row > maxRow) maxRow = row;

    rows.set(card.id, row);
    active.push({ cardId: card.id, endMinutes: getEndMinutes(card), rowIndex: row });
  }

  return { rows, rowCount: cards.length === 0 ? 0 : maxRow + 1 };
}

import {
  COLUMN_WIDTH,
  DAY_HOURS_VISIBLE,
  HOUR_WIDTH,
  CARD_MIN_WIDTH,
} from "@/lib/types";
import type { TravelCard } from "@/lib/types";

const DAY_START_HOUR = 6;

export function startMinutesFromColumnStart(
  startHour: number,
  startMinute: number,
): number {
  return (startHour - DAY_START_HOUR) * 60 + startMinute;
}

export function timeToX(startHour: number, startMinute: number, hourWidth = HOUR_WIDTH): number {
  const minutesFromStart = startMinutesFromColumnStart(startHour, startMinute);
  return (minutesFromStart / 60) * hourWidth;
}

export function durationToWidth(durationMinutes: number, hourWidth = HOUR_WIDTH): number {
  return (durationMinutes / 60) * hourWidth;
}

export function getEndAbsoluteMinutes(card: TravelCard): number {
  const startAbs =
    card.dayIndex * 24 * 60 + card.startHour * 60 + card.startMinute;
  return startAbs + card.durationMinutes;
}

export function getStartAbsoluteMinutes(card: TravelCard): number {
  return card.dayIndex * 24 * 60 + card.startHour * 60 + card.startMinute;
}

export function isCardCrossDay(card: TravelCard): boolean {
  return card.daySpan > 1;
}

export interface CardSegment {
  dayIndex: number;
  left: number;
  width: number;
  isFirstSegment: boolean;
  isLastSegment: boolean;
}

export function computeCardSegments(card: TravelCard, hourWidth = HOUR_WIDTH): CardSegment[] {
  const startAbs = getStartAbsoluteMinutes(card);
  const endAbs = startAbs + card.durationMinutes;
  // Compute actual day span from start/end absolute times
  const startDay = card.dayIndex;
  const endDayAbs = endAbs - 1; // last minute the card is active
  const endDay = Math.floor(endDayAbs / (24 * 60));
  const actualSpan = endDay - startDay + 1;

  const segments: CardSegment[] = [];
  for (let i = 0; i < actualSpan; i++) {
    const day = card.dayIndex + i;
    const dayWindowStartAbs = day * 24 * 60 + DAY_START_HOUR * 60;
    const dayWindowEndAbs = dayWindowStartAbs + DAY_HOURS_VISIBLE * 60;

    const segStartAbs = Math.max(startAbs, dayWindowStartAbs);
    const segEndAbs = Math.min(endAbs, dayWindowEndAbs);
    if (segEndAbs <= segStartAbs) continue;

    const left =
      ((segStartAbs - dayWindowStartAbs) / 60) * hourWidth;
    const width = Math.max(((segEndAbs - segStartAbs) / 60) * hourWidth, CARD_MIN_WIDTH);

    segments.push({
      dayIndex: day,
      left,
      width,
      isFirstSegment: i === 0,
      isLastSegment: i === actualSpan - 1,
    });
  }

  // Fallback for cards entirely outside visible windows
  if (segments.length === 0) {
    return [{
      dayIndex: card.dayIndex,
      left: timeToX(card.startHour, card.startMinute, hourWidth),
      width: Math.max(durationToWidth(card.durationMinutes, hourWidth), CARD_MIN_WIDTH),
      isFirstSegment: true,
      isLastSegment: true,
    }];
  }

  return segments;
}

export function computeDaySpan(card: Pick<TravelCard, "dayIndex" | "startHour" | "startMinute" | "durationMinutes">): number {
  const endTotal = card.startHour * 60 + card.startMinute + card.durationMinutes;
  const endDay = card.dayIndex + Math.floor(endTotal / (24 * 60));
  return endDay - card.dayIndex + 1;
}

export function formatCardTimeLabel(card: TravelCard): string {
  const start = formatHM(card.startHour, card.startMinute);
  const endTotal = card.startHour * 60 + card.startMinute + card.durationMinutes;
  const endHour = Math.floor(endTotal / 60) % 24;
  const endMinute = endTotal % 60;
  const end = formatHM(endHour, endMinute);
  if (card.daySpan > 1) {
    return `Day${card.dayIndex + 1} ${start} → Day${card.dayIndex + card.daySpan} ${end}`;
  }
  return `${start} - ${end}`;
}

export function formatHM(hour: number, minute: number): string {
  const h = ((hour % 24) + 24) % 24;
  return `${String(h).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export const TIMELINE_DIMENSIONS = {
  columnWidth: COLUMN_WIDTH,
  hourWidth: HOUR_WIDTH,
  dayStartHour: DAY_START_HOUR,
  dayHoursVisible: DAY_HOURS_VISIBLE,
} as const;

export function snapTo30Min(minutes: number): number {
  return Math.round(minutes / 30) * 30;
}

export function clampMinutesInColumn(minutes: number): number {
  const max = DAY_HOURS_VISIBLE * 60;
  return Math.max(0, Math.min(minutes, max - 30));
}

export function xToColumnMinutes(x: number, hourWidth = HOUR_WIDTH): number {
  return (x / hourWidth) * 60;
}

export interface ColumnTimeResult {
  startHour: number;
  startMinute: number;
}

export function xToTime(xWithinColumn: number, hourWidth = HOUR_WIDTH): ColumnTimeResult {
  const raw = xToColumnMinutes(xWithinColumn, hourWidth);
  const snapped = clampMinutesInColumn(snapTo30Min(raw));
  return {
    startHour: DAY_START_HOUR + Math.floor(snapped / 60),
    startMinute: snapped % 60,
  };
}

export function snapDurationMinutes(minutes: number, min = 30): number {
  return Math.max(min, snapTo30Min(minutes));
}

"use client";

import { useMemo, memo, useContext } from "react";
import { useDroppable } from "@dnd-kit/core";
import { useAppStore } from "@/lib/store";
import {
  CARD_DEFAULT_HEIGHT,
  CARD_ROW_GAP,
} from "@/lib/types";
import { TimelineContext } from "@/lib/contexts/TimelineContext";
import type { TravelCard as TravelCardType } from "@/lib/types";
import { computeCardSegments, xToTime, TIMELINE_DIMENSIONS } from "@/lib/utils/time";
import type { CardSegment } from "@/lib/utils/time";
import { computeStackRows } from "@/lib/utils/stack";
import { TravelCard } from "@/components/cards/TravelCard";
import { DayHeader } from "./DayHeader";
import { CurrentTimeLine } from "./CurrentTimeLine";

interface DayColumnProps {
  dayIndex: number;
  date: string;
  isToday: boolean;
}

const HEADER_HEIGHT = 48;
const MIN_COLUMN_BODY_HEIGHT = 200;
const ROW_STEP = CARD_DEFAULT_HEIGHT + CARD_ROW_GAP;

interface CardWithSegment {
  card: TravelCardType;
  segment: CardSegment;
  shadow: TravelCardType;
}

export const DayColumn = memo(function DayColumn({ dayIndex, date, isToday }: DayColumnProps) {
  const cards = useAppStore((s) => s.cards);
  const addCard = useAppStore((s) => s.addCard);
  const selectCard = useAppStore((s) => s.selectCard);
  const { columnWidth, hourWidth } = useContext(TimelineContext);
  const { setNodeRef, isOver } = useDroppable({
    id: `day-${dayIndex}`,
    data: { dayIndex },
  });

  const handleDoubleClick = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const xWithinColumn = e.clientX - rect.left;
    const time = xToTime(xWithinColumn, hourWidth);
    const newCard = {
      id: crypto.randomUUID(),
      tripPlanId: "",
      title: "新建行程",
      category: "other" as const,
      dayIndex,
      daySpan: 1,
      startHour: time.startHour,
      startMinute: time.startMinute,
      durationMinutes: 60,
      location: "",
      description: "",
      cost: 0,
      notes: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addCard(newCard);
    selectCard(newCard.id);
  };

  const cardsInDay = useMemo<CardWithSegment[]>(() => {
    const result: CardWithSegment[] = [];
    for (const card of cards) {
      const segments = computeCardSegments(card, hourWidth);
      const seg = segments.find((s) => s.dayIndex === dayIndex);
      if (!seg) continue;

      const minutesFromColumnStart =
        (seg.left / hourWidth) * 60;
      const totalMinutes = (seg.width / hourWidth) * 60;
      const shadowStartHour =
        TIMELINE_DIMENSIONS.dayStartHour +
        Math.floor(minutesFromColumnStart / 60);
      const shadowStartMinute = Math.round(minutesFromColumnStart % 60);

      const shadow: TravelCardType = {
        ...card,
        id: `${card.id}::${dayIndex}`,
        startHour: shadowStartHour,
        startMinute: shadowStartMinute,
        durationMinutes: Math.max(15, Math.round(totalMinutes)),
        daySpan: 1,
      };
      result.push({ card, segment: seg, shadow });
    }
    return result;
  }, [cards, dayIndex, hourWidth]);

  const stack = useMemo(
    () => computeStackRows(cardsInDay.map((c) => c.shadow)),
    [cardsInDay],
  );

  const totalCost = useMemo(
    () =>
      cardsInDay
        .filter((c) => c.segment.isFirstSegment)
        .reduce((sum, c) => sum + c.card.cost, 0),
    [cardsInDay],
  );

  const bodyHeight = Math.max(
    MIN_COLUMN_BODY_HEIGHT,
    stack.rowCount * ROW_STEP + 16,
  );

  return (
    <div
      className="relative shrink-0 border-r border-black/[0.06]"
      style={{ width: columnWidth }}
    >
      <DayHeader
        dayIndex={dayIndex}
        date={date}
        totalCost={totalCost}
        isToday={isToday}
      />
      <div
        ref={setNodeRef}
        onDoubleClick={handleDoubleClick}
        className={`relative transition-colors ${isOver ? "bg-[#0078D4]/5" : ""}`}
        style={{ height: bodyHeight }}
      >
        <CurrentTimeLine date={date} />
        {cardsInDay.map((c) => {
          const rowIndex = stack.rows.get(c.shadow.id) ?? 0;
          return (
            <TravelCard
              key={`${c.card.id}-${c.segment.dayIndex}`}
              card={c.card}
              segment={c.segment}
              rowIndex={rowIndex}
            />
          );
        })}
      </div>
      <div
        className="pointer-events-none absolute inset-x-0 top-12 bottom-0"
        style={{
          backgroundImage: `repeating-linear-gradient(to right, transparent 0, transparent ${hourWidth * 2 - 1}px, rgba(0,0,0,0.04) ${hourWidth * 2 - 1}px, rgba(0,0,0,0.04) ${hourWidth * 2}px)`,
          opacity: 0.4,
        }}
      />
    </div>
  );
});

export const DAY_COLUMN_HEADER_HEIGHT = HEADER_HEIGHT;

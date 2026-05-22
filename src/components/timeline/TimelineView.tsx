"use client";

import { useEffect, useMemo, useRef } from "react";
import dayjs from "dayjs";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useAppStore } from "@/lib/store";
import { useEscapeHandler } from "@/lib/hooks/useHotkeys";
import { COLUMN_WIDTH, HOUR_WIDTH } from "@/lib/types";
import {
  clampMinutesInColumn,
  snapTo30Min,
  TIMELINE_DIMENSIONS,
} from "@/lib/utils/time";
import { DayColumn } from "./DayColumn";
import { EmptyState } from "./EmptyState";

interface DayInfo {
  dayIndex: number;
  date: string;
  isToday: boolean;
}

export function TimelineView() {
  const cards = useAppStore((s) => s.cards);
  const isStreaming = useAppStore((s) => s.isStreaming);
  const startDate = useAppStore((s) => s.startDate);
  const endDate = useAppStore((s) => s.endDate);
  const closeSidebar = useAppStore((s) => s.closeSidebar);
  const moveCard = useAppStore((s) => s.moveCard);
  const scrollSignal = useAppStore((s) => s.scrollToTodaySignal);

  useEscapeHandler(10, () => {
    useAppStore.getState().closeSidebar();
    return true;
  });

  const scrollerRef = useRef<HTMLDivElement>(null);

  const days = useMemo<DayInfo[]>(() => {
    if (!startDate || !endDate) return [];
    const start = dayjs(startDate);
    const end = dayjs(endDate);
    const total = end.diff(start, "day") + 1;
    if (total <= 0 || total > 60) return [];
    const todayStr = dayjs().format("YYYY-MM-DD");
    return Array.from({ length: total }, (_, i) => {
      const d = start.add(i, "day");
      const dateStr = d.format("YYYY-MM-DD");
      return {
        dayIndex: i,
        date: dateStr,
        isToday: dateStr === todayStr,
      };
    });
  }, [startDate, endDate]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const data = event.active.data.current as
      | { cardId: string; originalDayIndex: number; originalStartMinutes: number }
      | undefined;
    if (!data) return;

    const overDayIndex = (event.over?.data.current as { dayIndex?: number } | undefined)?.dayIndex;
    const newDayIndex = overDayIndex ?? data.originalDayIndex;

    const dayShift = newDayIndex - data.originalDayIndex;
    const dayShiftPx = dayShift * COLUMN_WIDTH;

    const originalLeftPx =
      ((data.originalStartMinutes - TIMELINE_DIMENSIONS.dayStartHour * 60) / 60) *
      HOUR_WIDTH;
    const newLeftPx = originalLeftPx + event.delta.x - dayShiftPx;
    const rawMinutes = (newLeftPx / HOUR_WIDTH) * 60;
    const snapped = clampMinutesInColumn(snapTo30Min(rawMinutes));

    const newStartHour =
      TIMELINE_DIMENSIONS.dayStartHour + Math.floor(snapped / 60);
    const newStartMinute = snapped % 60;

    moveCard(data.cardId, newDayIndex, newStartHour, newStartMinute);
  };

  useEffect(() => {
    if (scrollSignal === 0) return;
    if (!scrollerRef.current) return;
    const todayIdx = days.findIndex((d) => d.isToday);
    if (todayIdx === -1) return;
    const target = Math.max(0, todayIdx * COLUMN_WIDTH - 40);
    scrollerRef.current.scrollTo({ left: target, behavior: "smooth" });
  }, [scrollSignal, days]);

  if (cards.length === 0) {
    return <EmptyState isLoading={isStreaming} />;
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div
        ref={scrollerRef}
        className="flex flex-1 overflow-x-auto overflow-y-hidden bg-[#faf9f6]"
        onClick={() => closeSidebar()}
      >
        <div className="flex min-h-full">
          {days.map((d) => (
            <DayColumn
              key={d.dayIndex}
              dayIndex={d.dayIndex}
              date={d.date}
              isToday={d.isToday}
            />
          ))}
        </div>
      </div>
    </DndContext>
  );
}

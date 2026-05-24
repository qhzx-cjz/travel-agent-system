"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import dayjs from "dayjs";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useAppStore } from "@/lib/store";
import { useEscapeHandler } from "@/lib/hooks/useHotkeys";
import { DAY_HOURS_VISIBLE } from "@/lib/types";
import type { TravelCard } from "@/lib/types";
import {
  clampMinutesInColumn,
  snapTo30Min,
  TIMELINE_DIMENSIONS,
} from "@/lib/utils/time";
import { TimelineContext } from "@/lib/contexts/TimelineContext";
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
  const isChatCollapsed = useAppStore((s) => s.isChatCollapsed);
  const isSidebarOpen = useAppStore((s) => s.isSidebarOpen);

  const [activeCard, setActiveCard] = useState<TravelCard | null>(null);

  useEscapeHandler(10, () => {
    useAppStore.getState().closeSidebar();
    return true;
  });

  const scrollerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(800);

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

  const availableWidth = containerWidth - (isSidebarOpen ? 340 : 0);
  const columnWidth = isChatCollapsed
    ? availableWidth / 2
    : availableWidth;
  const hourWidth = columnWidth / DAY_HOURS_VISIBLE;
  // Card baseline: 25vh from the top = 75% from the page bottom
  const cardTopOffset = Math.max(
    8,
    Math.round((typeof window !== "undefined" ? window.innerHeight : 900) * 0.25 - 108),
  );

  const dimsRef = useRef({ columnWidth, hourWidth });
  dimsRef.current = { columnWidth, hourWidth };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const cardId = (event.active.data.current as { cardId?: string })?.cardId;
    if (cardId) {
      const card = cards.find((c) => c.id === cardId);
      if (card) setActiveCard(card);
    }
  }, [cards]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const data = event.active.data.current as
      | { cardId: string; originalDayIndex: number; originalStartMinutes: number }
      | undefined;
    if (!data) return;

    const overDayIndex = (event.over?.data.current as { dayIndex?: number } | undefined)?.dayIndex;
    const newDayIndex = overDayIndex ?? data.originalDayIndex;

    const { columnWidth: cw, hourWidth: hw } = dimsRef.current;

    const dayShift = newDayIndex - data.originalDayIndex;
    const dayShiftPx = dayShift * cw;

    const originalLeftPx =
      ((data.originalStartMinutes - TIMELINE_DIMENSIONS.dayStartHour * 60) / 60) *
      hw;
    const newLeftPx = originalLeftPx + event.delta.x - dayShiftPx;
    const rawMinutes = (newLeftPx / hw) * 60;
    const snapped = clampMinutesInColumn(snapTo30Min(rawMinutes));

    const newStartHour =
      TIMELINE_DIMENSIONS.dayStartHour + Math.floor(snapped / 60);
    const newStartMinute = snapped % 60;

    moveCard(data.cardId, newDayIndex, newStartHour, newStartMinute);
    setActiveCard(null);
  }, [moveCard]);

  // ResizeObserver for container width
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [cards.length]);

  // wheel → horizontal scroll
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [cards.length]);

  useEffect(() => {
    if (scrollSignal === 0) return;
    if (!scrollerRef.current) return;
    const todayIdx = days.findIndex((d) => d.isToday);
    if (todayIdx === -1) return;
    const target = Math.max(0, todayIdx * columnWidth - 40);
    scrollerRef.current.scrollTo({ left: target, behavior: "smooth" });
  }, [scrollSignal, days, columnWidth]);

  return (
    <TimelineContext.Provider value={{ columnWidth, hourWidth, cardTopOffset }}>
      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div
          ref={containerRef}
          className="flex flex-1 overflow-hidden bg-[#f7f8fa]"
        >
          {cards.length === 0 ? (
            <EmptyState isLoading={isStreaming} />
          ) : (
            <div
              ref={scrollerRef}
              className="flex flex-1 overflow-x-auto overflow-y-hidden"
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
          )}
        </div>
        <DragOverlay dropAnimation={null}>
          {activeCard ? <DragOverlayCard card={activeCard} /> : null}
        </DragOverlay>
      </DndContext>
    </TimelineContext.Provider>
  );
}

function DragOverlayCard({ card }: { card: TravelCard }) {
  const timeLabel = `${String(card.startHour).padStart(2, "0")}:${String(card.startMinute).padStart(2, "0")}`;
  return (
    <div
      className="pointer-events-none flex h-[72px] items-center gap-3 overflow-hidden rounded-xl border border-white/20 bg-[#1a1a2e]/90 px-4 py-2 shadow-2xl backdrop-blur-md"
      style={{ width: 240, minWidth: 240 }}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#4f7cff]/20">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4f7cff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6v6l4 2" />
        </svg>
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold text-white">{card.title}</div>
        <div className="text-xs text-[#94a3b8]">{timeLabel} · {card.location || "未设置地点"}</div>
      </div>
    </div>
  );
}

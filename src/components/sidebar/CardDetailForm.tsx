"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppStore } from "@/lib/store";
import { CATEGORY_LABELS } from "@/lib/types";
import type { TravelCard, CardCategory } from "@/lib/types";
import { formatHM } from "@/lib/utils/time";

const CATEGORY_OPTIONS: CardCategory[] = [
  "transport",
  "sightseeing",
  "dining",
  "accommodation",
  "shopping",
  "other",
];

function displayHour(h: number): string {
  const d = ((h % 24) + 24) % 24;
  return String(d).padStart(2, "0");
}

function computeEndFromDuration(
  startHour: number,
  startMinute: number,
  durationMinutes: number,
): { endDayOffset: number; endHour: number; endMinute: number } {
  const endTotal = startHour * 60 + startMinute + durationMinutes;
  const endDayOffset = Math.floor(endTotal / (24 * 60));
  const remainder = endTotal % (24 * 60);
  const endHour = Math.floor(remainder / 60);
  const endMinute = remainder % 60;
  return { endDayOffset, endHour, endMinute };
}

function computeDurationFromEnd(
  startHour: number,
  startMinute: number,
  endDayOffset: number,
  endHour: number,
  endMinute: number,
): { durationMinutes: number; daySpan: number } {
  const startTotal = startHour * 60 + startMinute;
  const endTotal = endDayOffset * 24 * 60 + endHour * 60 + endMinute;
  const durationMinutes = Math.max(30, endTotal - startTotal);
  return { durationMinutes, daySpan: endDayOffset + 1 };
}

interface CardDetailFormProps {
  card: TravelCard;
}

export function CardDetailForm({ card }: CardDetailFormProps) {
  const updateCard = useAppStore((s) => s.updateCard);
  const deleteCard = useAppStore((s) => s.deleteCard);
  const startDate = useAppStore((s) => s.startDate);
  const endDate = useAppStore((s) => s.endDate);

  const days = useMemo(() => {
    if (!startDate || !endDate) return [];
    const start = new Date(startDate);
    const end = new Date(endDate);
    const total = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
    return Array.from({ length: Math.min(total, 60) }, (_, i) => i);
  }, [startDate, endDate]);

  const initialEnd = computeEndFromDuration(card.startHour, card.startMinute, card.durationMinutes);

  const [title, setTitle] = useState(card.title);
  const [category, setCategory] = useState<CardCategory>(card.category);
  const [dayIndex, setDayIndex] = useState(card.dayIndex);
  const [startHour, setStartHour] = useState(card.startHour);
  const [startMinute, setStartMinute] = useState(card.startMinute);
  const [durationMinutes, setDurationMinutes] = useState(card.durationMinutes);
  const [endDayOffset, setEndDayOffset] = useState(initialEnd.endDayOffset);
  const [endHour, setEndHour] = useState(initialEnd.endHour);
  const [endMinute, setEndMinute] = useState(initialEnd.endMinute);
  const [location, setLocation] = useState(card.location);
  const [description, setDescription] = useState(card.description);
  const [cost, setCost] = useState(card.cost);
  const [notes, setNotes] = useState(card.notes);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cardRef = useRef(card);
  const pendingRef = useRef<Record<string, unknown>>({});

  useEffect(() => {
    cardRef.current = card;
  }, [card]);

  useEffect(() => {
    const e = computeEndFromDuration(card.startHour, card.startMinute, card.durationMinutes);
    setTitle(card.title);
    setCategory(card.category);
    setDayIndex(card.dayIndex);
    setStartHour(card.startHour);
    setStartMinute(card.startMinute);
    setDurationMinutes(card.durationMinutes);
    setEndDayOffset(e.endDayOffset);
    setEndHour(e.endHour);
    setEndMinute(e.endMinute);
    setLocation(card.location);
    setDescription(card.description);
    setCost(card.cost);
    setNotes(card.notes);
  }, [card]);

  // Accumulate pending changes and flush with debounce
  const scheduleSave = useCallback(
    (fields: Record<string, unknown>) => {
      Object.assign(pendingRef.current, fields);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        const updates = { ...pendingRef.current };
        pendingRef.current = {};
        updateCard(cardRef.current.id, updates);
      }, 800);
    },
    [updateCard],
  );

  const handleChange = useCallback(
    (field: string, value: unknown, setter: (v: never) => void) => {
      setter(value as never);
      scheduleSave({ [field]: value });
    },
    [scheduleSave],
  );

  // When start time changes, recalculate duration from start→end
  const handleStartTimeChange = useCallback(
    (newStartHour: number, newStartMinute: number) => {
      setStartHour(newStartHour);
      setStartMinute(newStartMinute);
      const { durationMinutes: newDur, daySpan } = computeDurationFromEnd(
        newStartHour, newStartMinute, endDayOffset, endHour, endMinute,
      );
      setDurationMinutes(newDur);
      scheduleSave({ startHour: newStartHour, startMinute: newStartMinute, durationMinutes: newDur, daySpan });
    },
    [endDayOffset, endHour, endMinute, scheduleSave],
  );

  // When end time changes, recalculate duration from start→end
  const handleEndTimeChange = useCallback(
    (newEndDayOffset: number, newEndHour: number, newEndMinute: number) => {
      setEndDayOffset(newEndDayOffset);
      setEndHour(newEndHour);
      setEndMinute(newEndMinute);
      const { durationMinutes: newDur, daySpan } = computeDurationFromEnd(
        startHour, startMinute, newEndDayOffset, newEndHour, newEndMinute,
      );
      setDurationMinutes(newDur);
      scheduleSave({ durationMinutes: newDur, daySpan });
    },
    [startHour, startMinute, scheduleSave],
  );

  // When duration slider changes, recalculate end time from start+duration
  const handleDurationChange = useCallback(
    (newDuration: number) => {
      setDurationMinutes(newDuration);
      const e = computeEndFromDuration(startHour, startMinute, newDuration);
      setEndDayOffset(e.endDayOffset);
      setEndHour(e.endHour);
      setEndMinute(e.endMinute);
      scheduleSave({ durationMinutes: newDuration, daySpan: e.endDayOffset + 1 });
    },
    [startHour, startMinute, scheduleSave],
  );

  const handleDelete = useCallback(() => {
    deleteCard(card.id);
  }, [deleteCard, card.id]);

  const endDayDisplay = endDayOffset === 0 ? "当天" : `Day +${endDayOffset}`;

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {/* Title */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#616161]">标题</label>
          <input
            value={title}
            onChange={(e) => handleChange("title", e.target.value, setTitle)}
            className="w-full rounded-lg border border-black/[0.06] bg-white px-3 py-2 text-sm text-[#1D1D1F] placeholder-[#8E8E93] focus:border-[#0078D4]/40 focus:outline-none focus:ring-4 focus:ring-[#0078D4]/10"
            placeholder="行程标题"
          />
        </div>

        {/* Category */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#616161]">分类</label>
          <select
            value={category}
            onChange={(e) =>
              handleChange("category", e.target.value as CardCategory, setCategory)
            }
            className="w-full rounded-lg border border-black/[0.06] bg-white px-3 py-2 text-sm text-[#1D1D1F] focus:border-[#0078D4]/40 focus:outline-none focus:ring-4 focus:ring-[#0078D4]/10"
          >
            {CATEGORY_OPTIONS.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </div>

        {/* Day */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#616161]">开始日期</label>
          <select
            value={dayIndex}
            onChange={(e) =>
              handleChange("dayIndex", Number(e.target.value), setDayIndex)
            }
            className="w-full rounded-lg border border-black/[0.06] bg-white px-3 py-2 text-sm text-[#1D1D1F] focus:border-[#0078D4]/40 focus:outline-none focus:ring-4 focus:ring-[#0078D4]/10"
          >
            {days.map((d) => (
              <option key={d} value={d}>
                Day {d + 1}
              </option>
            ))}
          </select>
        </div>

        {/* Start time */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#616161]">开始时间</label>
          <div className="flex items-center gap-2">
            <select
              value={startHour}
              onChange={(e) =>
                handleStartTimeChange(Number(e.target.value), startMinute)
              }
              className="flex-1 rounded-lg border border-black/[0.06] bg-white px-2 py-2 text-sm text-[#1D1D1F] focus:border-[#0078D4]/40 focus:outline-none focus:ring-4 focus:ring-[#0078D4]/10"
            >
              {Array.from({ length: 25 }, (_, i) => i + 6).map((h) => (
                <option key={h} value={h}>
                  {displayHour(h)}:00{h >= 24 ? " (次日)" : ""}
                </option>
              ))}
            </select>
            <span className="text-sm text-[#616161]">:</span>
            <select
              value={startMinute}
              onChange={(e) =>
                handleStartTimeChange(startHour, Number(e.target.value))
              }
              className="w-20 rounded-lg border border-black/[0.06] bg-white px-2 py-2 text-sm text-[#1D1D1F] focus:border-[#0078D4]/40 focus:outline-none focus:ring-4 focus:ring-[#0078D4]/10"
            >
              <option value={0}>00</option>
              <option value={30}>30</option>
            </select>
          </div>
        </div>

        {/* End time */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#616161]">
            结束时间 · {endDayDisplay}
          </label>
          <div className="flex items-center gap-2">
            <select
              value={endDayOffset}
              onChange={(e) =>
                handleEndTimeChange(Number(e.target.value), endHour, endMinute)
              }
              className="w-22 rounded-lg border border-black/[0.06] bg-white px-2 py-2 text-xs text-[#1D1D1F] focus:border-[#0078D4]/40 focus:outline-none focus:ring-4 focus:ring-[#0078D4]/10"
            >
              {Array.from({ length: Math.max(endDayOffset + 2, 4) }, (_, i) => i).map((d) => (
                <option key={d} value={d}>
                  {d === 0 ? "当天" : `+${d}天`}
                </option>
              ))}
            </select>
            <select
              value={endHour}
              onChange={(e) =>
                handleEndTimeChange(endDayOffset, Number(e.target.value), endMinute)
              }
              className="flex-1 rounded-lg border border-black/[0.06] bg-white px-2 py-2 text-sm text-[#1D1D1F] focus:border-[#0078D4]/40 focus:outline-none focus:ring-4 focus:ring-[#0078D4]/10"
            >
              {Array.from({ length: 24 }, (_, i) => i).map((h) => (
                <option key={h} value={h}>
                  {displayHour(h)}:00
                </option>
              ))}
            </select>
            <span className="text-sm text-[#616161]">:</span>
            <select
              value={endMinute}
              onChange={(e) =>
                handleEndTimeChange(endDayOffset, endHour, Number(e.target.value))
              }
              className="w-20 rounded-lg border border-black/[0.06] bg-white px-2 py-2 text-sm text-[#1D1D1F] focus:border-[#0078D4]/40 focus:outline-none focus:ring-4 focus:ring-[#0078D4]/10"
            >
              <option value={0}>00</option>
              <option value={30}>30</option>
            </select>
          </div>
        </div>

        {/* Duration */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#616161]">
            持续时间（{durationMinutes} 分钟）
          </label>
          <input
            type="range"
            min={30}
            max={1200}
            step={30}
            value={durationMinutes}
            onChange={(e) => handleDurationChange(Number(e.target.value))}
            className="w-full accent-[#0078D4]"
          />
          <div className="mt-0.5 text-xs text-[#8E8E93]">
            {formatHM(startHour, startMinute)} — {formatHM(endHour, endMinute)}
            {endDayOffset > 0 ? ` (+${endDayOffset}天)` : ""}
            {endHour >= 24 ? " (次日)" : ""}
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#616161]">地点</label>
          <input
            value={location}
            onChange={(e) => handleChange("location", e.target.value, setLocation)}
            className="w-full rounded-lg border border-black/[0.06] bg-white px-3 py-2 text-sm text-[#1D1D1F] placeholder-[#8E8E93] focus:border-[#0078D4]/40 focus:outline-none focus:ring-4 focus:ring-[#0078D4]/10"
            placeholder="地点名称"
          />
        </div>

        {/* Cost */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#616161]">花费 (¥)</label>
          <input
            type="number"
            min={0}
            value={cost}
            onChange={(e) =>
              handleChange("cost", Math.max(0, Number(e.target.value)), setCost)
            }
            className="w-full rounded-lg border border-black/[0.06] bg-white px-3 py-2 text-sm text-[#1D1D1F] focus:border-[#0078D4]/40 focus:outline-none focus:ring-4 focus:ring-[#0078D4]/10"
            placeholder="0"
          />
        </div>

        {/* Description */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#616161]">描述</label>
          <textarea
            value={description}
            onChange={(e) => handleChange("description", e.target.value, setDescription)}
            rows={3}
            className="w-full resize-none rounded-lg border border-black/[0.06] bg-white px-3 py-2 text-sm text-[#1D1D1F] placeholder-[#8E8E93] focus:border-[#0078D4]/40 focus:outline-none focus:ring-4 focus:ring-[#0078D4]/10"
            placeholder="简短描述"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#616161]">备注</label>
          <textarea
            value={notes}
            onChange={(e) => handleChange("notes", e.target.value, setNotes)}
            rows={2}
            className="w-full resize-none rounded-lg border border-black/[0.06] bg-white px-3 py-2 text-sm text-[#1D1D1F] placeholder-[#8E8E93] focus:border-[#0078D4]/40 focus:outline-none focus:ring-4 focus:ring-[#0078D4]/10"
            placeholder="备注信息"
          />
        </div>
      </div>

      {/* Delete button */}
      <div className="border-t border-black/[0.06] px-5 py-3">
        <button
          onClick={handleDelete}
          className="w-full rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-100"
        >
          删除此行程
        </button>
      </div>
    </div>
  );
}

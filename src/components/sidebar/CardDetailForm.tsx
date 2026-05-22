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

  const [title, setTitle] = useState(card.title);
  const [category, setCategory] = useState<CardCategory>(card.category);
  const [dayIndex, setDayIndex] = useState(card.dayIndex);
  const [startHour, setStartHour] = useState(card.startHour);
  const [startMinute, setStartMinute] = useState(card.startMinute);
  const [durationMinutes, setDurationMinutes] = useState(card.durationMinutes);
  const [location, setLocation] = useState(card.location);
  const [description, setDescription] = useState(card.description);
  const [cost, setCost] = useState(card.cost);
  const [notes, setNotes] = useState(card.notes);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cardRef = useRef(card);

  useEffect(() => {
    cardRef.current = card;
  }, [card]);

  useEffect(() => {
    setTitle(card.title);
    setCategory(card.category);
    setDayIndex(card.dayIndex);
    setStartHour(card.startHour);
    setStartMinute(card.startMinute);
    setDurationMinutes(card.durationMinutes);
    setLocation(card.location);
    setDescription(card.description);
    setCost(card.cost);
    setNotes(card.notes);
  }, [card]);

  const debouncedSave = useCallback(
    (field: string, value: unknown) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        updateCard(cardRef.current.id, { [field]: value });
      }, 800);
    },
    [updateCard],
  );

  const handleChange = useCallback(
    (field: string, value: unknown, setter: (v: never) => void) => {
      setter(value as never);
      debouncedSave(field, value);
    },
    [debouncedSave],
  );

  const handleDelete = useCallback(() => {
    deleteCard(card.id);
  }, [deleteCard, card.id]);

  const endTotal = startHour * 60 + startMinute + durationMinutes;
  const endHour = Math.floor(endTotal / 60);
  const endMinute = endTotal % 60;

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {/* Title */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#8b7355]">标题</label>
          <input
            value={title}
            onChange={(e) => handleChange("title", e.target.value, setTitle)}
            className="w-full rounded-lg border border-[#e5e0d8] bg-white px-3 py-2 text-sm text-[#1a1a1a] placeholder-[#c4b99a] focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
            placeholder="行程标题"
          />
        </div>

        {/* Category */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#8b7355]">分类</label>
          <select
            value={category}
            onChange={(e) =>
              handleChange("category", e.target.value as CardCategory, setCategory)
            }
            className="w-full rounded-lg border border-[#e5e0d8] bg-white px-3 py-2 text-sm text-[#1a1a1a] focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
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
          <label className="mb-1 block text-xs font-medium text-[#8b7355]">日期</label>
          <select
            value={dayIndex}
            onChange={(e) =>
              handleChange("dayIndex", Number(e.target.value), setDayIndex)
            }
            className="w-full rounded-lg border border-[#e5e0d8] bg-white px-3 py-2 text-sm text-[#1a1a1a] focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
          >
            {days.map((d) => (
              <option key={d} value={d}>
                Day {d + 1}
              </option>
            ))}
          </select>
        </div>

        {/* Time: start hour + minute */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#8b7355]">开始时间</label>
          <div className="flex items-center gap-2">
            <select
              value={startHour}
              onChange={(e) =>
                handleChange("startHour", Number(e.target.value), setStartHour)
              }
              className="flex-1 rounded-lg border border-[#e5e0d8] bg-white px-2 py-2 text-sm text-[#1a1a1a] focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
            >
              {Array.from({ length: 25 }, (_, i) => i + 6).map((h) => (
                <option key={h} value={h}>
                  {displayHour(h)}:00{h >= 24 ? " (次日)" : ""}
                </option>
              ))}
            </select>
            <span className="text-sm text-[#8b7355]">:</span>
            <select
              value={startMinute}
              onChange={(e) =>
                handleChange("startMinute", Number(e.target.value), setStartMinute)
              }
              className="w-20 rounded-lg border border-[#e5e0d8] bg-white px-2 py-2 text-sm text-[#1a1a1a] focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
            >
              <option value={0}>00</option>
              <option value={30}>30</option>
            </select>
          </div>
        </div>

        {/* Duration */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#8b7355]">
            持续时间（{durationMinutes} 分钟）
          </label>
          <input
            type="range"
            min={30}
            max={1200}
            step={30}
            value={durationMinutes}
            onChange={(e) =>
              handleChange("durationMinutes", Number(e.target.value), setDurationMinutes)
            }
            className="w-full accent-amber-400"
          />
          <div className="mt-0.5 text-xs text-[#c4b99a]">
            {formatHM(startHour, startMinute)} — {formatHM(endHour, endMinute)}
            {endHour >= 24 ? " (次日)" : ""}
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#8b7355]">地点</label>
          <input
            value={location}
            onChange={(e) => handleChange("location", e.target.value, setLocation)}
            className="w-full rounded-lg border border-[#e5e0d8] bg-white px-3 py-2 text-sm text-[#1a1a1a] placeholder-[#c4b99a] focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
            placeholder="地点名称"
          />
        </div>

        {/* Cost */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#8b7355]">花费 (¥)</label>
          <input
            type="number"
            min={0}
            value={cost}
            onChange={(e) =>
              handleChange("cost", Math.max(0, Number(e.target.value)), setCost)
            }
            className="w-full rounded-lg border border-[#e5e0d8] bg-white px-3 py-2 text-sm text-[#1a1a1a] focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
            placeholder="0"
          />
        </div>

        {/* Description */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#8b7355]">描述</label>
          <textarea
            value={description}
            onChange={(e) => handleChange("description", e.target.value, setDescription)}
            rows={3}
            className="w-full resize-none rounded-lg border border-[#e5e0d8] bg-white px-3 py-2 text-sm text-[#1a1a1a] placeholder-[#c4b99a] focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
            placeholder="简短描述"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="mb-1 block text-xs font-medium text-[#8b7355]">备注</label>
          <textarea
            value={notes}
            onChange={(e) => handleChange("notes", e.target.value, setNotes)}
            rows={2}
            className="w-full resize-none rounded-lg border border-[#e5e0d8] bg-white px-3 py-2 text-sm text-[#1a1a1a] placeholder-[#c4b99a] focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
            placeholder="备注信息"
          />
        </div>
      </div>

      {/* Delete button */}
      <div className="border-t border-[#e5e0d8] px-5 py-3">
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

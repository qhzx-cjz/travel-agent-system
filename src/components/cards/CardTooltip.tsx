"use client";

import type { TravelCard } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";
import { formatCardTimeLabel } from "@/lib/utils/time";

interface CardTooltipProps {
  card: TravelCard;
  rect: DOMRect | null;
  visible: boolean;
}

export function CardTooltip({ card, rect, visible }: CardTooltipProps) {
  if (!visible || !rect) return null;

  const tooltipWidth = 180;
  const tooltipHeight = 110;

  let left = rect.left + rect.width / 2 - tooltipWidth / 2;
  // Clamp to viewport
  if (left < 8) left = 8;
  if (left + tooltipWidth > window.innerWidth - 8) {
    left = window.innerWidth - tooltipWidth - 8;
  }

  // Prefer above; fallback below
  const aboveY = rect.top - tooltipHeight - 6;
  const belowY = rect.bottom + 6;
  const top = aboveY >= 8 ? aboveY : belowY;

  return (
    <div
      className="pointer-events-none fixed z-[100] rounded-lg border border-[#e5e0d8] bg-white px-3 py-2 text-xs shadow-lg"
      style={{ left, top, width: tooltipWidth }}
    >
      <div className="mb-1 font-semibold text-[#0f172a] truncate">
        {card.title}
      </div>
      <div className="space-y-0.5">
        <div className="flex justify-between">
          <span className="text-[#8b7355]">分类</span>
          <span className="text-[#5c4a2e]">{CATEGORY_LABELS[card.category]}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#8b7355]">时间</span>
          <span className="text-[#5c4a2e] tabular-nums">{formatCardTimeLabel(card)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#8b7355]">地点</span>
          <span className="text-[#5c4a2e] truncate max-w-[120px]">{card.location || "—"}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#8b7355]">花费</span>
          <span className="text-[#5c4a2e]">{card.cost > 0 ? `¥${card.cost.toLocaleString()}` : "免费"}</span>
        </div>
      </div>
    </div>
  );
}

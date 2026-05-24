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

  const tooltipWidth = 190;
  const tooltipHeight = 120;

  let left = rect.left + rect.width / 2 - tooltipWidth / 2;
  if (left < 8) left = 8;
  if (left + tooltipWidth > window.innerWidth - 8) {
    left = window.innerWidth - tooltipWidth - 8;
  }

  const aboveY = rect.top - tooltipHeight - 6;
  const belowY = rect.bottom + 6;
  const top = aboveY >= 8 ? aboveY : belowY;

  return (
    <div
      className="pointer-events-none fixed z-[100] rounded-xl bg-white/95 border border-[#e5e7eb] shadow-lg animate-scale-in px-3.5 py-2.5 text-xs"
      style={{ left, top, width: tooltipWidth }}
    >
      <div className="mb-1.5 font-semibold text-[#1a1a2e] truncate">
        {card.title}
      </div>
      <div className="space-y-0.5">
        <div className="flex justify-between">
          <span className="text-[#94a3b8]">分类</span>
          <span className="text-[#64748b]">{CATEGORY_LABELS[card.category]}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#94a3b8]">时间</span>
          <span className="text-[#64748b] tabular-nums">{formatCardTimeLabel(card)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#94a3b8]">地点</span>
          <span className="text-[#64748b] truncate max-w-[120px]">{card.location || "—"}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#94a3b8]">花费</span>
          <span className="text-[#64748b]">{card.cost > 0 ? `¥${card.cost.toLocaleString()}` : "免费"}</span>
        </div>
      </div>
    </div>
  );
}

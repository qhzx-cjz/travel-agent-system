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
      className="pointer-events-none fixed z-[100] rounded-xl acrylic-card animate-scale-in px-3.5 py-2.5 text-xs"
      style={{ left, top, width: tooltipWidth }}
    >
      <div className="mb-1.5 font-semibold text-[#1D1D1F] truncate">
        {card.title}
      </div>
      <div className="space-y-0.5">
        <div className="flex justify-between">
          <span className="text-[#8E8E93]">分类</span>
          <span className="text-[#616161]">{CATEGORY_LABELS[card.category]}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#8E8E93]">时间</span>
          <span className="text-[#616161] tabular-nums">{formatCardTimeLabel(card)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#8E8E93]">地点</span>
          <span className="text-[#616161] truncate max-w-[120px]">{card.location || "—"}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#8E8E93]">花费</span>
          <span className="text-[#616161]">{card.cost > 0 ? `¥${card.cost.toLocaleString()}` : "免费"}</span>
        </div>
      </div>
    </div>
  );
}

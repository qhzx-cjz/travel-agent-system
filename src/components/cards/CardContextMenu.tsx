"use client";

import { useEffect, useRef } from "react";
import type { TravelCard, CardCategory } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";

interface CardContextMenuProps {
  card: TravelCard;
  position: { x: number; y: number };
  onClose: () => void;
  onDelete: () => void;
  onCopy: () => void;
  onChangeCategory: (cat: CardCategory) => void;
}

const CATEGORY_OPTIONS: CardCategory[] = [
  "transport",
  "sightseeing",
  "dining",
  "accommodation",
  "shopping",
  "other",
];

export function CardContextMenu({
  card,
  position,
  onClose,
  onDelete,
  onCopy,
  onChangeCategory,
}: CardContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("mousedown", handler, true);
    window.addEventListener("keydown", keyHandler);
    return () => {
      window.removeEventListener("mousedown", handler, true);
      window.removeEventListener("keydown", keyHandler);
    };
  }, [onClose]);

  const style: React.CSSProperties = {
    position: "fixed",
    left: Math.min(position.x, window.innerWidth - 180),
    top: Math.min(position.y, window.innerHeight - 360),
    zIndex: 100,
  };

  return (
    <div
      ref={ref}
      style={style}
      className="w-44 rounded-lg border border-[#e5e0d8] bg-white py-1 shadow-xl"
    >
      <button
        onClick={() => { onCopy(); onClose(); }}
        className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-[#5c4a2e] transition-colors hover:bg-[#f5f0e8]"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
        复制卡片
      </button>

      <div className="my-0.5 border-t border-[#f5f0e8]" />

      <div className="px-3 py-1 text-[10px] font-medium text-[#c4b99a]">更改分类</div>
      {CATEGORY_OPTIONS.map((cat) => (
        <button
          key={cat}
          onClick={() => { onChangeCategory(cat); onClose(); }}
          className={`flex w-full items-center gap-2 px-3 py-1.5 text-xs transition-colors hover:bg-[#f5f0e8] ${
            cat === card.category ? "font-semibold text-amber-700" : "text-[#5c4a2e]"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${
            cat === card.category ? "bg-amber-400" : "bg-[#e5e0d8]"
          }`} />
          {CATEGORY_LABELS[cat]}
        </button>
      ))}

      <div className="my-0.5 border-t border-[#f5f0e8]" />

      <button
        onClick={() => { onDelete(); onClose(); }}
        className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-red-600 transition-colors hover:bg-red-50"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
        删除卡片
      </button>
    </div>
  );
}

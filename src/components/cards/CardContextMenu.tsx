"use client";

import { useEffect, useRef, useCallback } from "react";
import type { TravelCard, CardCategory } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";
import { useEscapeHandler } from "@/lib/hooks/useHotkeys";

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

  useEscapeHandler(100, useCallback(() => { onClose(); return true; }, [onClose]));

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    window.addEventListener("mousedown", handler, true);
    return () => window.removeEventListener("mousedown", handler, true);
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
      className="w-44 rounded-xl bg-white border border-[#e5e7eb] shadow-xl py-1 animate-scale-in"
    >
      <button
        onClick={() => { onCopy(); onClose(); }}
        className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-[#64748b] transition-colors hover:bg-[#f1f5f9]"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
        复制卡片
      </button>

      <div className="my-0.5 border-t border-[#e5e7eb]" />

      <div className="px-3 py-1 text-[10px] font-medium text-[#94a3b8]">更改分类</div>
      {CATEGORY_OPTIONS.map((cat) => (
        <button
          key={cat}
          onClick={() => { onChangeCategory(cat); onClose(); }}
          className={`flex w-full items-center gap-2 px-3 py-1.5 text-xs transition-colors hover:bg-[#eef2ff] ${
            cat === card.category ? "font-semibold text-[#4f7cff]" : "text-[#64748b]"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${
            cat === card.category ? "bg-[#4f7cff]" : "bg-[#d1d5db]"
          }`} />
          {CATEGORY_LABELS[cat]}
        </button>
      ))}

      <div className="my-0.5 border-t border-[#e5e7eb]" />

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

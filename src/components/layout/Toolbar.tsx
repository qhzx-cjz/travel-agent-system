"use client";

import { useAppStore } from "@/lib/store";

export function Toolbar() {
  const tripTitle = useAppStore((s) => s.tripTitle);
  const destination = useAppStore((s) => s.destination);
  const startDate = useAppStore((s) => s.startDate);
  const endDate = useAppStore((s) => s.endDate);
  const budget = useAppStore((s) => s.budget);
  const cards = useAppStore((s) => s.cards);
  const undo = useAppStore((s) => s.undo);
  const redo = useAppStore((s) => s.redo);

  const totalCost = cards.reduce((sum, c) => sum + c.cost, 0);
  const budgetPercent = budget > 0 ? Math.min((totalCost / budget) * 100, 100) : 0;

  return (
    <header className="flex h-12 shrink-0 items-center gap-4 border-b border-[#e5e0d8] bg-white px-5">
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
        </div>
        <h1 className="text-sm font-semibold text-[#1a1a1a]">
          {tripTitle || "未命名行程"}
        </h1>
      </div>

      {destination && (
        <span className="hidden text-xs text-[#8b7355] sm:inline">
          {destination} · {startDate} ~ {endDate}
        </span>
      )}

      {budget > 0 && (
        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs font-medium text-[#5c4a2e]">
            ¥{totalCost.toLocaleString()} / ¥{budget.toLocaleString()}
          </span>
          <div className="h-1.5 w-28 overflow-hidden rounded-full bg-[#f5f0e8]">
            <div
              className="h-full rounded-full bg-amber-400 transition-all duration-500"
              style={{ width: `${budgetPercent}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex items-center gap-0.5">
        <button
          onClick={undo}
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#8b7355] transition-colors hover:bg-[#f5f0e8] hover:text-[#5c4a2e]"
          title="Ctrl+Z"
        >
          撤销
        </button>
        <button
          onClick={redo}
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#8b7355] transition-colors hover:bg-[#f5f0e8] hover:text-[#5c4a2e]"
          title="Ctrl+Y"
        >
          重做
        </button>
      </div>
    </header>
  );
}

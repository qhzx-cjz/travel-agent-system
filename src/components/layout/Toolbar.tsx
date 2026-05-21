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
    <header className="flex h-12 shrink-0 items-center gap-4 border-b bg-white px-4">
      <h1 className="text-sm font-semibold text-zinc-900">
        {tripTitle || "未命名行程"}
      </h1>
      {destination && (
        <span className="text-xs text-zinc-500">
          {destination} · {startDate} ~ {endDate}
        </span>
      )}
      {budget > 0 && (
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-zinc-500">
            ¥{totalCost.toLocaleString()} / ¥{budget.toLocaleString()}
          </span>
          <div className="h-2 w-24 overflow-hidden rounded-full bg-zinc-100">
            <div
              className="h-full rounded-full bg-zinc-800 transition-all"
              style={{ width: `${budgetPercent}%` }}
            />
          </div>
        </div>
      )}
      <div className="flex items-center gap-1">
        <button
          onClick={undo}
          className="rounded p-1.5 text-xs text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
          title="撤销 (Ctrl+Z)"
        >
          撤销
        </button>
        <button
          onClick={redo}
          className="rounded p-1.5 text-xs text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
          title="重做 (Ctrl+Y)"
        >
          重做
        </button>
      </div>
    </header>
  );
}

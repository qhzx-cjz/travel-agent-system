"use client";

import { useAppStore } from "@/lib/store";

export function StatusBar() {
  const cards = useAppStore((s) => s.cards);

  return (
    <footer className="flex h-7 shrink-0 items-center border-t bg-zinc-50 px-4">
      <span className="text-xs text-zinc-400">共 {cards.length} 个行程</span>
    </footer>
  );
}

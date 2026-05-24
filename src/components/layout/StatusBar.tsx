"use client";

import { useAppStore } from "@/lib/store";

export function StatusBar() {
  const cards = useAppStore((s) => s.cards);

  return (
    <footer className="flex h-7 shrink-0 items-center border-t border-[#e5e7eb] bg-white px-5">
      <span className="text-xs text-[#94a3b8]">
        共 {cards.length} 个行程
      </span>
    </footer>
  );
}

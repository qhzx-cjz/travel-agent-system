"use client";

import { useAppStore } from "@/lib/store";

export function StatusBar() {
  const cards = useAppStore((s) => s.cards);

  return (
    <footer className="flex h-7 shrink-0 items-center border-t border-black/[0.06] bg-white/70 backdrop-blur-sm px-5">
      <span className="text-xs text-[#8E8E93]">
        共 {cards.length} 个行程
      </span>
    </footer>
  );
}

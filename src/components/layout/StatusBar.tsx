"use client";

import { useAppStore } from "@/lib/store";

export function StatusBar() {
  const cards = useAppStore((s) => s.cards);

  return (
    <footer className="flex h-7 shrink-0 items-center border-t border-[#e5e0d8] bg-[#faf9f6] px-5">
      <span className="text-xs text-[#c4b99a]">
        共 {cards.length} 个行程
      </span>
    </footer>
  );
}

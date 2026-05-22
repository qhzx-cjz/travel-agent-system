"use client";

import { useCallback } from "react";
import { useAppStore } from "@/lib/store";
import { useEscapeHandler } from "@/lib/hooks/useHotkeys";
import { CardDetailForm } from "./CardDetailForm";

export function EditSidebar() {
  const selectedCardId = useAppStore((s) => s.selectedCardId);
  const isSidebarOpen = useAppStore((s) => s.isSidebarOpen);
  const cards = useAppStore((s) => s.cards);
  const closeSidebar = useAppStore((s) => s.closeSidebar);

  const card = cards.find((c) => c.id === selectedCardId);

  useEscapeHandler(50, useCallback(() => {
    if (useAppStore.getState().isSidebarOpen) {
      closeSidebar();
      return true;
    }
    return false;
  }, [closeSidebar]));

  return (
    <div
      className={`flex h-full flex-col border-l border-[#e5e0d8] bg-white transition-all duration-200 ${
        isSidebarOpen && card ? "w-[340px]" : "w-0 overflow-hidden"
      }`}
    >
      {isSidebarOpen && card ? (
        <>
          <div className="flex items-center justify-between border-b border-[#e5e0d8] px-5 py-3">
            <h3 className="text-sm font-semibold text-[#1a1a1a]">编辑行程</h3>
            <button
              onClick={closeSidebar}
              className="rounded-lg p-1 text-[#8b7355] transition-colors hover:bg-[#f5f0e8] hover:text-[#5c4a2e]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-hidden">
            <CardDetailForm card={card} />
          </div>
        </>
      ) : null}
    </div>
  );
}

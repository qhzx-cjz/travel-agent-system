"use client";

import { useState, useRef, useEffect } from "react";
import { useAppStore } from "@/lib/store";

export function TripSelector() {
  const tripTitle = useAppStore((s) => s.tripTitle);
  const tripId = useAppStore((s) => s.tripId);
  const tripList = useAppStore((s) => s.tripList);
  const loadTripFull = useAppStore((s) => s.loadTripFull);
  const createNewTrip = useAppStore((s) => s.createNewTrip);

  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const displayTitle = tripTitle || "新行程";

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-[#4f7cff]/6 rounded-md transition-colors"
      >
        <div className="h-2 w-2 shrink-0 rounded-full bg-[#4f7cff]" />
        <span className="flex-1 font-semibold text-[#1a1a2e] truncate">
          {displayTitle}
        </span>
        <svg
          className={`h-3.5 w-3.5 shrink-0 text-[#94a3b8] transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 rounded-xl border border-[#e5e7eb] bg-white shadow-lg overflow-hidden">
          <div className="max-h-[280px] overflow-y-auto">
            {tripList.length === 0 && (
              <div className="px-4 py-6 text-center text-xs text-[#94a3b8]">
                暂无保存的行程
              </div>
            )}
            {tripList.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  if (t.id !== tripId) {
                    loadTripFull(t.id);
                  }
                  setOpen(false);
                }}
                className={`w-full px-4 py-3 text-left transition-colors hover:bg-[#4f7cff]/5 ${
                  t.id === tripId ? "bg-[#4f7cff]/8" : ""
                }`}
              >
                <div className="text-sm font-medium text-[#1a1a2e] truncate">
                  {t.title}
                </div>
                <div className="mt-0.5 text-xs text-[#94a3b8]">
                  {t.destination} · {t.startDate} ~ {t.endDate}
                  {t.cardCount !== undefined && (
                    <span className="ml-2">({t.cardCount} 项)</span>
                  )}
                </div>
              </button>
            ))}
          </div>
          <div className="border-t border-[#e5e7eb]">
            <button
              onClick={() => {
                createNewTrip();
                setOpen(false);
              }}
              className="flex w-full items-center gap-1.5 px-4 py-2.5 text-sm text-[#1a1a2e] hover:bg-[#4f7cff]/5 transition-colors"
            >
              <svg
                className="h-4 w-4 text-[#4f7cff]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              新建行程
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import dayjs from "dayjs";
import { useSession, signOut } from "next-auth/react";
import { useAppStore } from "@/lib/store";

export function Toolbar() {
  const { data: session } = useSession();
  const tripTitle = useAppStore((s) => s.tripTitle);
  const destination = useAppStore((s) => s.destination);
  const startDate = useAppStore((s) => s.startDate);
  const endDate = useAppStore((s) => s.endDate);
  const budget = useAppStore((s) => s.budget);
  const cards = useAppStore((s) => s.cards);
  const addCard = useAppStore((s) => s.addCard);
  const selectCard = useAppStore((s) => s.selectCard);
  const undo = useAppStore((s) => s.undo);
  const redo = useAppStore((s) => s.redo);
  const syncToServer = useAppStore((s) => s.syncToServer);
  const requestScrollToToday = useAppStore((s) => s.requestScrollToToday);

  const totalCost = cards.reduce((sum, c) => sum + c.cost, 0);
  const budgetPercent = budget > 0 ? Math.min((totalCost / budget) * 100, 100) : 0;

  const handleAddCard = () => {
    const newCard = {
      id: crypto.randomUUID(),
      tripPlanId: "",
      title: "新建行程",
      category: "other" as const,
      dayIndex: 0,
      daySpan: 1,
      startHour: 9,
      startMinute: 0,
      durationMinutes: 60,
      location: "",
      description: "",
      cost: 0,
      notes: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addCard(newCard);
    selectCard(newCard.id);
  };

  const userEmail = session?.user?.email ?? "";
  const userInitial = userEmail ? userEmail.charAt(0).toUpperCase() : "?";

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
      setMenuOpen(false);
    }
  }, []);

  useEffect(() => {
    if (menuOpen) {
      window.addEventListener("mousedown", handleClickOutside, true);
      return () => window.removeEventListener("mousedown", handleClickOutside, true);
    }
  }, [menuOpen, handleClickOutside]);

  const handleLogout = () => {
    signOut({ callbackUrl: "/login" });
  };

  const [saved, setSaved] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSave = async () => {
    await syncToServer();
    setSaved(true);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => setSaved(false), 1500);
  };

  const todayInRange = (() => {
    if (!startDate || !endDate) return false;
    const today = dayjs().startOf("day");
    return (
      today.isSame(dayjs(startDate)) ||
      today.isSame(dayjs(endDate)) ||
      (today.isAfter(dayjs(startDate)) && today.isBefore(dayjs(endDate)))
    );
  })();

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
          onClick={handleAddCard}
          className="mr-1 flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-50"
          title="新建行程 (Ctrl+N)"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          新建
        </button>
        {todayInRange && (
          <button
            onClick={requestScrollToToday}
            className="mr-1 flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-50"
            title="跳到今天"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4l3 2" />
            </svg>
            回到今天
          </button>
        )}
        <button
          onClick={handleSave}
          disabled={!destination}
          className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
            saved
              ? "text-green-600 bg-green-50"
              : "text-[#8b7355] hover:bg-[#f5f0e8] hover:text-[#5c4a2e]"
          } disabled:opacity-40 disabled:cursor-not-allowed`}
          title="保存行程 (Ctrl+S)"
        >
          {saved ? "已保存" : "保存"}
        </button>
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

        <div className="relative ml-3" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-200"
            title={userEmail}
          >
            {userInitial}
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-full z-20 mt-1.5 w-48 rounded-lg border border-[#e5e0d8] bg-white py-1 shadow-xl">
              <div className="border-b border-[#f5f0e8] px-4 py-2">
                <p className="truncate text-xs font-medium text-[#1a1a1a]">{userEmail}</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 px-4 py-2 text-xs text-[#8b7355] transition-colors hover:bg-[#f5f0e8] hover:text-red-600"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                退出登录
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

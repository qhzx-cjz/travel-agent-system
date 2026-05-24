"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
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
  const avatarRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [menuPos, setMenuPos] = useState({ top: 0, right: 0 });

  const handleClickOutside = useCallback((e: MouseEvent) => {
    const target = e.target as Node;
    const hitAvatar = menuRef.current?.contains(target);
    const hitDropdown = dropdownRef.current?.contains(target);
    if (!hitAvatar && !hitDropdown) {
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
    <header className="relative z-10 flex h-12 shrink-0 items-center gap-4 border-b border-black/[0.06] bg-white/80 backdrop-blur-xl px-5">
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0078D4]/10">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0078D4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
        </div>
        <h1 className="text-sm font-semibold text-[#1D1D1F]">
          {tripTitle || "未命名行程"}
        </h1>
      </div>

      {destination && (
        <span className="hidden text-xs text-[#616161] sm:inline">
          {destination} · {startDate} ~ {endDate}
        </span>
      )}

      {budget > 0 && (
        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs font-medium text-[#616161]">
            ¥{totalCost.toLocaleString()} / ¥{budget.toLocaleString()}
          </span>
          <div className="h-1.5 w-28 overflow-hidden rounded-full bg-black/[0.06]">
            <div
              className="h-full rounded-full bg-[#0078D4] transition-all duration-500"
              style={{ width: `${budgetPercent}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex items-center gap-0.5">
        <button
          onClick={handleAddCard}
          className="mr-1 flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#0078D4] transition-colors hover:bg-[#0078D4]/8"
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
            className="mr-1 flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#0078D4] transition-colors hover:bg-[#0078D4]/8"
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
              : "text-[#616161] hover:bg-black/[0.06] hover:text-[#1D1D1F]"
          } disabled:opacity-40 disabled:cursor-not-allowed`}
          title="保存行程 (Ctrl+S)"
        >
          {saved ? "已保存" : "保存"}
        </button>
        <button
          onClick={undo}
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#616161] transition-colors hover:bg-black/[0.06] hover:text-[#1D1D1F]"
          title="Ctrl+Z"
        >
          撤销
        </button>
        <button
          onClick={redo}
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#616161] transition-colors hover:bg-black/[0.06] hover:text-[#1D1D1F]"
          title="Ctrl+Y"
        >
          重做
        </button>

        <div className="relative ml-3" ref={menuRef}>
          <button
            ref={avatarRef}
            onClick={() => {
              if (!menuOpen && avatarRef.current) {
                const rect = avatarRef.current.getBoundingClientRect();
                setMenuPos({ top: rect.bottom + 6, right: window.innerWidth - rect.right });
              }
              setMenuOpen((v) => !v);
            }}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0078D4]/10 text-xs font-semibold text-[#0078D4] transition-colors hover:bg-[#0078D4]/20"
            title={userEmail}
          >
            {userInitial}
          </button>
          {menuOpen &&
            createPortal(
              <div
                ref={dropdownRef}
                className="fixed z-[9999] w-48 rounded-xl border border-black/[0.06] bg-white/95 backdrop-blur-xl py-1 shadow-xl"
                style={{ top: menuPos.top, right: menuPos.right }}
              >
                <div className="border-b border-black/[0.06] px-4 py-2">
                  <p className="truncate text-xs font-medium text-[#1D1D1F]">{userEmail}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-4 py-2 text-xs text-[#616161] transition-colors hover:bg-black/[0.04] hover:text-red-500"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  退出登录
                </button>
              </div>,
              document.body,
            )}
        </div>
      </div>
    </header>
  );
}

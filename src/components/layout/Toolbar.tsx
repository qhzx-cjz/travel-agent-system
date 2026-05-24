"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import dayjs from "dayjs";
import { useSession, signOut } from "next-auth/react";
import { useAppStore } from "@/lib/store";
import { exportTripPDF } from "@/lib/utils/pdf";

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

  const [exporting, setExporting] = useState(false);

  const handleExportPDF = async () => {
    if (!destination || cards.length === 0) return;
    setExporting(true);
    try {
      await exportTripPDF(tripTitle, destination, startDate, endDate, budget, cards);
    } finally {
      setExporting(false);
    }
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
    <header className="relative z-20 flex h-12 shrink-0 items-center gap-4 bg-[#1a1a2e] px-5">
      <div className="flex items-center gap-2.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#4f7cff]/20">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4f7cff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
        </div>
        <h1 className="text-sm font-semibold text-white">
          {tripTitle || "未命名行程"}
        </h1>
      </div>

      {destination && (
        <span className="hidden text-xs text-[#94a3b8] sm:inline">
          {destination} · {startDate} ~ {endDate}
        </span>
      )}

      <div className="ml-auto flex items-center gap-4">
        {budget > 0 && (
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-medium text-[#94a3b8]">
              ¥{totalCost.toLocaleString()} / ¥{budget.toLocaleString()}
            </span>
            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-[#4f7cff] transition-all duration-500"
                style={{ width: `${budgetPercent}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center gap-0.5">
          <button
            onClick={handleAddCard}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[#4f7cff] transition-colors hover:bg-[#4f7cff]/15"
            title="新建行程 (Ctrl+N)"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            新建
          </button>
          {todayInRange && (
            <button
              onClick={requestScrollToToday}
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[#94a3b8] transition-colors hover:bg-white/10 hover:text-white"
              title="跳到今天"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4l3 2" />
              </svg>
              回到今天
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={!destination}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              saved
                ? "text-green-400 bg-green-400/10"
                : "text-[#94a3b8] hover:bg-white/10 hover:text-white"
            } disabled:opacity-30 disabled:cursor-not-allowed`}
            title="保存行程 (Ctrl+S)"
          >
            {saved ? "已保存" : "保存"}
          </button>
          <button
            onClick={undo}
            className="rounded-lg px-3 py-2 text-sm font-medium text-[#94a3b8] transition-colors hover:bg-white/10 hover:text-white"
            title="Ctrl+Z"
          >
            撤销
          </button>
          <button
            onClick={redo}
            className="rounded-lg px-3 py-2 text-sm font-medium text-[#94a3b8] transition-colors hover:bg-white/10 hover:text-white"
            title="Ctrl+Y"
          >
            重做
          </button>
          <button
            onClick={handleExportPDF}
            disabled={!destination || cards.length === 0 || exporting}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[#94a3b8] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
            title="导出 PDF"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            {exporting ? "导出中..." : "导出"}
          </button>
        </div>

        <div className="relative ml-3 border-l border-white/10 pl-3" ref={menuRef}>
          <button
            ref={avatarRef}
            onClick={() => {
              if (!menuOpen && avatarRef.current) {
                const rect = avatarRef.current.getBoundingClientRect();
                setMenuPos({ top: rect.bottom + 6, right: window.innerWidth - rect.right });
              }
              setMenuOpen((v) => !v);
            }}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#4f7cff]/25 text-xs font-semibold text-[#4f7cff] transition-colors hover:bg-[#4f7cff]/35"
            title={userEmail}
          >
            {userInitial}
          </button>
          {menuOpen &&
            createPortal(
              <div
                ref={dropdownRef}
                className="fixed z-[9999] w-48 rounded-xl border border-[#e5e7eb] bg-white py-1 shadow-xl"
                style={{ top: menuPos.top, right: menuPos.right }}
              >
                <div className="border-b border-[#e5e7eb] px-4 py-2">
                  <p className="truncate text-xs font-medium text-[#1a1a2e]">{userEmail}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-4 py-2 text-xs text-[#64748b] transition-colors hover:bg-[#f1f5f9] hover:text-red-500"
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

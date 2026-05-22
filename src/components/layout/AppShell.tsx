"use client";

import { useEffect, useCallback, type ReactNode } from "react";
import { Toolbar } from "@/components/layout/Toolbar";
import { StatusBar } from "@/components/layout/StatusBar";
import { useAppStore } from "@/lib/store";
import { useHotkeys } from "@/lib/hooks/useHotkeys";

export function AppShell({ children }: { children: ReactNode }) {
  const loadFromServer = useAppStore((s) => s.loadFromServer);
  const fetchTripList = useAppStore((s) => s.fetchTripList);
  const addCard = useAppStore((s) => s.addCard);
  const selectCard = useAppStore((s) => s.selectCard);
  const syncToServer = useAppStore((s) => s.syncToServer);
  const selectedCardId = useAppStore((s) => s.selectedCardId);
  const deleteCard = useAppStore((s) => s.deleteCard);
  const undo = useAppStore((s) => s.undo);
  const redo = useAppStore((s) => s.redo);

  useEffect(() => {
    loadFromServer();
    fetchTripList();
  }, [loadFromServer, fetchTripList]);

  const handleNewCard = useCallback(() => {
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
  }, [addCard, selectCard]);

  const handleDelete = useCallback(() => {
    if (selectedCardId) deleteCard(selectedCardId);
  }, [selectedCardId, deleteCard]);

  const handleSave = useCallback(() => {
    syncToServer();
  }, [syncToServer]);

  useHotkeys({
    onUndo: undo,
    onRedo: redo,
    onNewCard: handleNewCard,
    onSave: handleSave,
    onDeleteSelected: handleDelete,
  });

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <Toolbar />
      <div className="flex flex-1 overflow-hidden">{children}</div>
      <StatusBar />
    </div>
  );
}

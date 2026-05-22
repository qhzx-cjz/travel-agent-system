"use client";

import { useEffect, useRef } from "react";

// ─── Escape priority chain ──────────────────────────────────────────────────

type EscapeHandler = () => boolean;
interface EscapeEntry {
  id: symbol;
  priority: number;
  handler: EscapeHandler;
}

const escapeRegistry: EscapeEntry[] = [];

function registerEscape(id: symbol, priority: number, handler: EscapeHandler) {
  escapeRegistry.push({ id, priority, handler });
  escapeRegistry.sort((a, b) => b.priority - a.priority);
}

function unregisterEscape(id: symbol) {
  const idx = escapeRegistry.findIndex((e) => e.id === id);
  if (idx !== -1) escapeRegistry.splice(idx, 1);
}

export function useEscapeHandler(
  priority: number,
  handler: EscapeHandler,
) {
  const id = useRef<symbol>(Symbol()).current;
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    registerEscape(id, priority, handlerRef.current);
    return () => unregisterEscape(id);
  }, [id, priority]);
}

// ─── Global hotkeys ─────────────────────────────────────────────────────────

export interface HotkeyHandlers {
  onUndo?: () => void;
  onRedo?: () => void;
  onNewCard?: () => void;
  onSave?: () => void;
  onDeleteSelected?: () => void;
}

export function useHotkeys(handlers: HotkeyHandlers) {
  const ref = useRef(handlers);
  ref.current = handlers;

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable;

      const mod = e.ctrlKey || e.metaKey;

      // Ctrl+S — save (always, even in inputs)
      if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        ref.current.onSave?.();
        return;
      }

      // Ctrl+Z — undo
      if (mod && !e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        ref.current.onUndo?.();
        return;
      }

      // Ctrl+Y or Ctrl+Shift+Z — redo
      if (
        mod &&
        (e.key.toLowerCase() === "y" ||
          (e.shiftKey && e.key.toLowerCase() === "z"))
      ) {
        e.preventDefault();
        ref.current.onRedo?.();
        return;
      }

      // Ctrl+N — new card (global)
      if (mod && e.key.toLowerCase() === "n") {
        e.preventDefault();
        ref.current.onNewCard?.();
        return;
      }

      // Delete/Backspace — only when not focused on an input
      if ((e.key === "Delete" || e.key === "Backspace") && !isInput) {
        ref.current.onDeleteSelected?.();
        return;
      }

      // Escape — priority chain
      if (e.key === "Escape") {
        for (const entry of escapeRegistry) {
          if (entry.handler()) break;
        }
      }
    }

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
}

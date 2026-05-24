"use client";

import { useCallback, useRef } from "react";
import { useAppStore } from "@/lib/store";
import { HOUR_WIDTH } from "@/lib/types";
import {
  snapTo30Min,
  xToColumnMinutes,
} from "@/lib/utils/time";
import type { TravelCard } from "@/lib/types";

interface ResizeHandleProps {
  card: TravelCard;
  side: "left" | "right";
}

const MIN_DURATION = 30;
const MAX_DURATION = 20 * 60;

export function ResizeHandle({ card, side }: ResizeHandleProps) {
  const updateCard = useAppStore((s) => s.updateCard);
  const cardElRef = useRef<HTMLElement | null>(null);

  const startStateRef = useRef<{
    startX: number;
    originalStartMinutes: number;
    originalDuration: number;
    originalLeftPx: number;
    originalEndMinutes: number;
    originalWidth: number;
  } | null>(null);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.stopPropagation();
      e.preventDefault();
      (e.target as HTMLElement).setPointerCapture(e.pointerId);

      const cardEl = (e.currentTarget as HTMLElement).parentElement as HTMLElement;
      cardElRef.current = cardEl;
      const rect = cardEl.getBoundingClientRect();

      const startMinutes = card.startHour * 60 + card.startMinute;
      startStateRef.current = {
        startX: e.clientX,
        originalStartMinutes: startMinutes,
        originalDuration: card.durationMinutes,
        originalLeftPx: (startMinutes - 6 * 60) / 60 * HOUR_WIDTH,
        originalEndMinutes: startMinutes + card.durationMinutes,
        originalWidth: rect.width,
      };
    },
    [card.startHour, card.startMinute, card.durationMinutes],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const state = startStateRef.current;
      const cardEl = cardElRef.current;
      if (!state || !cardEl) return;
      e.stopPropagation();

      const deltaX = e.clientX - state.startX;
      const deltaMinutes = xToColumnMinutes(deltaX);

      if (side === "right") {
        const newDuration = snapTo30Min(state.originalDuration + deltaMinutes);
        const clamped = Math.max(
          MIN_DURATION,
          Math.min(newDuration, MAX_DURATION, 20 * 60 - state.originalStartMinutes + 6 * 60),
        );
        const newWidth = (clamped / 60) * HOUR_WIDTH;
        cardEl.style.width = `${newWidth}px`;
        cardEl.style.transition = "none";
      } else {
        const newStartMin = snapTo30Min(state.originalStartMinutes + deltaMinutes);
        const minStart = 6 * 60;
        const maxStart = state.originalEndMinutes - MIN_DURATION;
        const clamped = Math.max(minStart, Math.min(newStartMin, maxStart));
        const newDuration = state.originalEndMinutes - clamped;
        const newLeft = ((clamped - 6 * 60) / 60) * HOUR_WIDTH;
        const newWidth = (newDuration / 60) * HOUR_WIDTH;
        cardEl.style.left = `${newLeft}px`;
        cardEl.style.width = `${newWidth}px`;
        cardEl.style.transition = "none";
      }
    },
    [side],
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.stopPropagation();
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }

      const state = startStateRef.current;
      const cardEl = cardElRef.current;
      if (!state) return;

      // Calculate final values from the preview state
      const deltaX = e.clientX - state.startX;
      const deltaMinutes = xToColumnMinutes(deltaX);

      if (side === "right") {
        const newDuration = snapTo30Min(state.originalDuration + deltaMinutes);
        const clamped = Math.max(
          MIN_DURATION,
          Math.min(newDuration, MAX_DURATION, 20 * 60 - state.originalStartMinutes + 6 * 60),
        );
        if (clamped !== card.durationMinutes) {
          updateCard(card.id, { durationMinutes: clamped });
        }
      } else {
        const newStartMin = snapTo30Min(state.originalStartMinutes + deltaMinutes);
        const minStart = 6 * 60;
        const maxStart = state.originalEndMinutes - MIN_DURATION;
        const clamped = Math.max(minStart, Math.min(newStartMin, maxStart));
        const newDuration = state.originalEndMinutes - clamped;
        const newStartHour = Math.floor(clamped / 60);
        const newStartMinute = clamped % 60;
        if (
          newStartHour !== card.startHour ||
          newStartMinute !== card.startMinute ||
          newDuration !== card.durationMinutes
        ) {
          updateCard(card.id, {
            startHour: newStartHour,
            startMinute: newStartMinute,
            durationMinutes: newDuration,
          });
        }
      }

      // Restore inline styles — React will reconcile them on next render
      if (cardEl) {
        cardEl.style.width = "";
        cardEl.style.left = "";
        cardEl.style.transition = "";
      }

      startStateRef.current = null;
      cardElRef.current = null;
    },
    [side, card.id, card.startHour, card.startMinute, card.durationMinutes, updateCard],
  );

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={(e) => e.stopPropagation()}
      className={`absolute top-0 z-10 flex h-full w-1.5 cursor-ew-resize items-center justify-center opacity-0 transition-opacity hover:opacity-100 group-hover:opacity-60 ${
        side === "left" ? "-left-0.5" : "-right-0.5"
      }`}
      style={{ touchAction: "none" }}
    >
      <div className="h-6 w-0.5 rounded-full bg-current" />
    </div>
  );
}

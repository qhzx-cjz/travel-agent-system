"use client";

import { useEffect, useRef } from "react";
import type { ChatMessage } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import { MessageBubble } from "./MessageBubble";

interface MessageListProps {
  messages: ChatMessage[];
  onRetry?: () => void;
}

const NEW_TRIP_HINTS = [
  "我想去东京玩 5 天，预算 1.5 万",
  "推荐一个云南 7 天自驾路线",
  "帮我安排一个周末周边游",
];

const REFINE_HINTS = [
  "把第二天的午餐换成寿司店",
  "在第三天加一个温泉行程",
  "调整预算到 2 万元",
  "更换第四天的酒店为五星级",
];

export function MessageList({ messages, onRetry }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const hasTrip = useAppStore((s) => s.cards.length > 0);
  const hints = hasTrip ? REFINE_HINTS : NEW_TRIP_HINTS;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="scrollbar-thin flex-1 space-y-3 overflow-y-auto py-4">
      {messages.length === 0 && (
        <div className="px-4 py-12 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#eef2ff]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4f7cff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M8 14s1.5 2 4 2 4-2 4-2" />
              <line x1="9" y1="9" x2="9.01" y2="9" />
              <line x1="15" y1="9" x2="15.01" y2="9" />
            </svg>
          </div>
          <p className="text-sm font-medium text-[#1a1a2e]">
            AI 旅行规划助手
          </p>
          <p className="mt-1 text-xs text-[#94a3b8]">
            {hasTrip ? "描述你想如何调整行程" : "描述你的旅行需求，我来帮你规划行程"}
          </p>
          <div className="mt-4 flex flex-col gap-1.5">
            {hints.map((hint) => (
              <p key={hint} className="text-xs text-[#94a3b8]">
                &ldquo;{hint}&rdquo;
              </p>
            ))}
          </div>
        </div>
      )}
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} onRetry={onRetry} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}

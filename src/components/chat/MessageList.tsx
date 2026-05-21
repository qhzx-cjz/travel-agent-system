"use client";

import { useEffect, useRef } from "react";
import type { ChatMessage } from "@/lib/types";
import { MessageBubble } from "./MessageBubble";

interface MessageListProps {
  messages: ChatMessage[];
}

export function MessageList({ messages }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="scrollbar-thin flex-1 space-y-3 overflow-y-auto py-4">
      {messages.length === 0 && (
        <div className="px-4 py-12 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-amber-50">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M8 14s1.5 2 4 2 4-2 4-2" />
              <line x1="9" y1="9" x2="9.01" y2="9" />
              <line x1="15" y1="9" x2="15.01" y2="9" />
            </svg>
          </div>
          <p className="text-sm font-medium text-[#8b7355]">
            AI 旅行规划助手
          </p>
          <p className="mt-1 text-xs text-[#c4b99a]">
            描述你的旅行需求，我来帮你规划行程
          </p>
          <div className="mt-4 flex flex-col gap-1.5">
            {["我想去东京玩 5 天，预算 1.5 万", "推荐一个云南 7 天自驾路线", "帮我安排一个周末周边游"].map((hint) => (
              <p key={hint} className="text-xs text-[#d4c8b5]">
                &ldquo;{hint}&rdquo;
              </p>
            ))}
          </div>
        </div>
      )}
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}

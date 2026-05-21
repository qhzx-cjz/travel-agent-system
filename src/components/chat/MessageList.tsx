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
    <div className="flex-1 space-y-3 overflow-y-auto py-3">
      {messages.length === 0 && (
        <div className="px-3 py-8 text-center">
          <p className="text-sm text-zinc-400">描述你的旅行需求，AI 为你规划行程</p>
          <p className="mt-2 text-xs text-zinc-300">
            试试说：&ldquo;我想去东京玩 5 天，预算 1.5 万&rdquo;
          </p>
        </div>
      )}
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}

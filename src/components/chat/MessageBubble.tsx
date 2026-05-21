"use client";

import type { ChatMessage } from "@/lib/types";
import { ParamCard } from "./ParamCard";

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  if (message.type === "param_card" && message.metadata?.extractedParams) {
    return (
      <div className="flex justify-start px-3">
        <ParamCard params={message.metadata.extractedParams as Record<string, unknown>} />
      </div>
    );
  }

  return (
    <div className={`flex px-3 ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed ${
          isUser
            ? "bg-zinc-900 text-white"
            : "bg-zinc-100 text-zinc-800"
        }`}
      >
        {message.content || (
          <span className="inline-flex items-center gap-0.5">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:0ms]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:150ms]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:300ms]" />
          </span>
        )}
      </div>
    </div>
  );
}

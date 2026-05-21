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
      <div className="flex justify-start px-4">
        <ParamCard params={message.metadata.extractedParams as Record<string, unknown>} />
      </div>
    );
  }

  return (
    <div className={`flex px-4 ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? "bg-amber-500 text-white shadow-sm"
            : "bg-[#f5f0e8] text-[#3d3628]"
        }`}
      >
        {message.content || (
          <span className="inline-flex items-center gap-1 px-1">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-amber-300 [animation-delay:0ms]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-amber-400 [animation-delay:150ms]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-amber-500 [animation-delay:300ms]" />
          </span>
        )}
      </div>
    </div>
  );
}

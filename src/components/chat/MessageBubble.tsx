"use client";

import type { ChatMessage } from "@/lib/types";
import { ParamCard } from "./ParamCard";

interface MessageBubbleProps {
  message: ChatMessage;
  onRetry?: () => void;
}

export function MessageBubble({ message, onRetry }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const isError = !!message.metadata?.isError;
  const showParams = !!message.metadata?.extractedParams;

  if (isUser) {
    return (
      <div className="flex justify-end px-4">
        <div className="max-w-[85%] rounded-2xl bg-[#0078D4] px-4 py-2.5 text-sm leading-relaxed text-white shadow-md">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 px-4">
      {showParams && (
        <ParamCard params={message.metadata!.extractedParams as Record<string, unknown>} />
      )}
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isError
            ? "border border-red-200 bg-red-50 text-red-700"
            : "bg-white/80 backdrop-blur-sm border border-black/[0.06] text-[#1D1D1F]"
        }`}
      >
        {isError ? (
          <div>
            <p>{message.content}</p>
            {onRetry && (
              <button
                onClick={onRetry}
                className="mt-1.5 text-xs font-medium text-red-600 underline underline-offset-2 hover:text-red-700"
              >
                重新发送
              </button>
            )}
          </div>
        ) : message.content ? (
          message.content
        ) : (
          <span className="inline-flex items-center gap-1 px-1">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0078D4]/40 [animation-delay:0ms]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0078D4]/60 [animation-delay:150ms]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0078D4]/80 [animation-delay:300ms]" />
          </span>
        )}
      </div>
    </div>
  );
}

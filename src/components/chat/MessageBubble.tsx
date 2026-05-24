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
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-[#4f7cff] px-4 py-2.5 text-sm leading-relaxed text-white shadow-sm">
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
        className={`max-w-[85%] rounded-2xl rounded-bl-md px-4 py-2.5 text-sm leading-relaxed ${
          isError
            ? "border border-red-200 bg-red-50 text-red-700"
            : "bg-[#f1f5f9] text-[#1a1a2e]"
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
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#4f7cff]/40 [animation-delay:0ms]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#4f7cff]/60 [animation-delay:150ms]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#4f7cff]/80 [animation-delay:300ms]" />
          </span>
        )}
      </div>
    </div>
  );
}

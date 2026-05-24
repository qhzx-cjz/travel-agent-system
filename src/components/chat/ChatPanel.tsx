"use client";

import { useCallback, useRef } from "react";
import { useAppStore } from "@/lib/store";
import type { ChatMessage } from "@/lib/types";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";
import { TripSelector } from "@/components/layout/TripSelector";

export function ChatPanel() {
  const messages = useAppStore((s) => s.messages);
  const isStreaming = useAppStore((s) => s.isStreaming);
  const addMessage = useAppStore((s) => s.addMessage);
  const setStreaming = useAppStore((s) => s.setStreaming);
  const setTrip = useAppStore((s) => s.setTrip);
  const isChatCollapsed = useAppStore((s) => s.isChatCollapsed);
  const toggleChat = useAppStore((s) => s.toggleChat);

  const lastUserMessageRef = useRef<string>("");

  const handleSend = useCallback(
    async (text: string) => {
      lastUserMessageRef.current = text;

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: text,
        type: "text",
        timestamp: Date.now(),
      };
      addMessage(userMsg);

      const assistantMsgId = crypto.randomUUID();
      const assistantMsg: ChatMessage = {
        id: assistantMsgId,
        role: "assistant",
        content: "",
        type: "text",
        timestamp: Date.now(),
      };
      addMessage(assistantMsg);
      setStreaming(true);

      try {
        const priorMessages = useAppStore.getState().messages;
        const history = priorMessages
          .filter((m) => m.id !== userMsg.id && m.id !== assistantMsgId)
          .filter((m) => m.role === "user" || m.role === "assistant")
          .filter((m) => m.content && m.content.trim().length > 0)
          .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

        // Build tripState if there's an existing trip
        const currentCards = useAppStore.getState().cards;
        let tripState: object | undefined;
        if (currentCards.length > 0) {
          const cardIdToIndex = new Map<string, number>();
          currentCards.forEach((c, i) => cardIdToIndex.set(c.id, i));

          const stateLinks = useAppStore.getState().links;
          tripState = {
            title: useAppStore.getState().tripTitle,
            destination: useAppStore.getState().destination,
            startDate: useAppStore.getState().startDate,
            endDate: useAppStore.getState().endDate,
            budget: useAppStore.getState().budget,
            cards: currentCards.map((c) => ({
              title: c.title,
              category: c.category,
              dayIndex: c.dayIndex,
              daySpan: c.daySpan,
              startHour: c.startHour,
              startMinute: c.startMinute,
              durationMinutes: c.durationMinutes,
              location: c.location,
              description: c.description,
              cost: c.cost,
            })),
            links: stateLinks.map((l) => ({
              fromIndex: cardIdToIndex.get(l.fromCardId) ?? 0,
              toIndex: cardIdToIndex.get(l.toCardId) ?? 0,
            })),
          };
        }

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, history, tripState }),
        });

        if (!response.ok || !response.body) {
          throw new Error("Request failed");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const data = line.slice(6);
            if (data === "[DONE]") break;

            try {
              const parsed = JSON.parse(data);

              if (parsed.type === "text") {
                useAppStore.setState((s) => ({
                  messages: s.messages.map((m) =>
                    m.id === assistantMsgId
                      ? { ...m, content: m.content + parsed.content }
                      : m,
                  ),
                }));
              } else if (parsed.type === "param_card") {
                useAppStore.setState((s) => ({
                  messages: s.messages.map((m) =>
                    m.id === assistantMsgId
                      ? {
                          ...m,
                          metadata: { ...m.metadata, extractedParams: parsed.params },
                        }
                      : m,
                  ),
                }));
              } else if (parsed.type === "plan_data") {
                setTrip({
                  id: parsed.trip.id ?? crypto.randomUUID(),
                  title: parsed.trip.title ?? "旅行计划",
                  destination: parsed.trip.destination ?? "",
                  startDate: parsed.trip.startDate ?? "",
                  endDate: parsed.trip.endDate ?? "",
                  budget: parsed.trip.budget ?? 0,
                  cards: parsed.trip.cards ?? [],
                  links: parsed.trip.links ?? [],
                });
              } else if (parsed.type === "error") {
                const errorMsg: string = parsed.message ?? "服务暂时不可用，请稍后再试。";
                useAppStore.setState((s) => ({
                  messages: s.messages.map((m) =>
                    m.id === assistantMsgId
                      ? {
                          ...m,
                          content: errorMsg,
                          metadata: { isError: true },
                        }
                      : m,
                  ),
                }));
                break;
              }
            } catch {
              // ignore malformed
            }
          }
        }
      } catch (err) {
        let errorContent: string;
        if (err instanceof TypeError) {
          errorContent = "网络连接失败，请检查网络后重试。";
        } else {
          errorContent = "服务暂时不可用，请稍后重试。";
        }
        useAppStore.setState((s) => ({
          messages: s.messages.map((m) =>
            m.id === assistantMsgId
              ? { ...m, content: errorContent, metadata: { isError: true } }
              : m,
          ),
        }));
      } finally {
        setStreaming(false);
      }
    },
    [addMessage, setStreaming, setTrip],
  );

  const handleRetry = useCallback(() => {
    const lastText = lastUserMessageRef.current;
    if (!lastText) return;
    // Remove the error message before retrying
    useAppStore.setState((s) => ({
      messages: s.messages.filter((m) => !m.metadata?.isError),
    }));
    handleSend(lastText);
  }, [handleSend]);

  if (isChatCollapsed) {
    return (
      <aside className="flex w-10 shrink-0 flex-col items-center border-r border-black/[0.06] bg-[#F5F5F7]/80 py-3 transition-all duration-200">
        <button
          onClick={toggleChat}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#616161] hover:bg-[#0078D4]/10 hover:text-[#0078D4] transition-colors duration-200"
          title="展开对话面板"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 4l4 4-4 4" />
          </svg>
        </button>
      </aside>
    );
  }

  return (
    <aside className="flex w-[360px] shrink-0 flex-col border-r border-black/[0.06] bg-[#F5F5F7]/80 backdrop-blur-xl transition-all duration-200">
      <div className="flex items-center justify-between border-b border-black/[0.06] px-2 py-1.5">
        <TripSelector />
        <button
          onClick={toggleChat}
          className="ml-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#616161] hover:bg-[#0078D4]/10 hover:text-[#0078D4] transition-colors duration-200"
          title="收起对话面板"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10 4l-4 4 4 4" />
          </svg>
        </button>
      </div>
      <MessageList messages={messages} onRetry={handleRetry} />
      {isStreaming && (
        <div className="mx-4 mb-3 flex items-center gap-3 rounded-xl border border-[#0078D4]/15 bg-[#0078D4]/5 px-4 py-3 shadow-sm backdrop-blur-sm">
          <div className="flex items-center gap-1">
            <span className="h-2 w-2 animate-bounce rounded-full bg-[#0078D4]/50 [animation-delay:0ms]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-[#0078D4]/70 [animation-delay:150ms]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-[#0078D4] [animation-delay:300ms]" />
          </div>
          <span className="text-sm font-medium text-[#0078D4]">
            AI 正在为您规划行程...
          </span>
        </div>
      )}
      <ChatInput onSend={handleSend} disabled={isStreaming} />
    </aside>
  );
}

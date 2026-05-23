import { create } from "zustand";
import type { TravelCard, CardLink, ChatMessage, HistorySnapshot, TripSummary } from "@/lib/types";
import { computeDaySpan } from "@/lib/utils/time";

const PERSIST_KEY = "trip-store-v1";

function persistState(state: Pick<AppState, "tripId" | "tripTitle" | "destination" | "startDate" | "endDate" | "budget" | "cards" | "links" | "messages" | "isChatCollapsed">) {
  try {
    localStorage.setItem(PERSIST_KEY, JSON.stringify(state));
  } catch {
    // localStorage full or unavailable
  }
}

function loadPersistedState(): Partial<AppState> | null {
  try {
    const raw = localStorage.getItem(PERSIST_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function normalizeMessages(messages: ChatMessage[]): ChatMessage[] {
  return messages.map((m) => {
    if (typeof m.metadata === "string" && m.metadata) {
      try {
        return { ...m, metadata: JSON.parse(m.metadata) };
      } catch {
        return { ...m, metadata: undefined };
      }
    }
    return m;
  });
}

let syncTimer: ReturnType<typeof setTimeout> | null = null;

interface AppState {
  tripId: string | null;
  tripTitle: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;

  cards: TravelCard[];
  links: CardLink[];

  messages: ChatMessage[];
  isStreaming: boolean;

  selectedCardId: string | null;
  isSidebarOpen: boolean;
  isChatCollapsed: boolean;
  toggleChat: () => void;

  history: HistorySnapshot[];
  historyIndex: number;

  scrollToTodaySignal: number;
  requestScrollToToday: () => void;

  setTrip: (trip: {
    id: string;
    title: string;
    destination: string;
    startDate: string;
    endDate: string;
    budget: number;
    cards: TravelCard[];
    links: CardLink[];
  }) => void;
  resetTrip: () => void;

  addCard: (card: TravelCard) => void;
  updateCard: (id: string, updates: Partial<TravelCard>) => void;
  deleteCard: (id: string) => void;
  moveCard: (id: string, newDay: number, newStartHour: number, newStartMinute: number) => void;
  resizeCard: (id: string, newDurationMinutes: number) => void;
  setCardDaySpan: (id: string, daySpan: number) => void;

  addLink: (link: CardLink) => void;
  removeLink: (id: string) => void;

  addMessage: (message: ChatMessage) => void;
  setStreaming: (isStreaming: boolean) => void;

  selectCard: (id: string | null) => void;
  closeSidebar: () => void;

  pushHistory: () => void;
  undo: () => void;
  redo: () => void;

  clearAll: () => void;

  tripList: TripSummary[];

  fetchTripList: () => Promise<void>;
  loadTripFull: (tripId: string) => Promise<void>;
  createNewTrip: () => Promise<void>;

  syncToServer: () => Promise<void>;
  scheduleSync: () => void;
  loadFromServer: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  tripId: null,
  tripTitle: "",
  destination: "",
  startDate: "",
  endDate: "",
  budget: 0,
  cards: [],
  links: [],
  messages: [],
  isStreaming: false,
  selectedCardId: null,
  isSidebarOpen: false,
  isChatCollapsed: false,
  history: [],
  historyIndex: -1,
  scrollToTodaySignal: 0,
  tripList: [],

  requestScrollToToday: () =>
    set((s) => ({ scrollToTodaySignal: s.scrollToTodaySignal + 1 })),

  setTrip: (trip) => {
    set({
      tripId: trip.id,
      tripTitle: trip.title,
      destination: trip.destination,
      startDate: trip.startDate,
      endDate: trip.endDate,
      budget: trip.budget,
      cards: trip.cards,
      links: trip.links,
      history: [],
      historyIndex: -1,
    });
    const state = get();
    persistState({
      tripId: state.tripId,
      tripTitle: state.tripTitle,
      destination: state.destination,
      startDate: state.startDate,
      endDate: state.endDate,
      budget: state.budget,
      cards: state.cards,
      links: state.links,
      messages: state.messages,
      isChatCollapsed: state.isChatCollapsed,
    });
    get().syncToServer();
  },

  resetTrip: () => {
    localStorage.removeItem(PERSIST_KEY);
    set({
      tripId: null,
      tripTitle: "",
      destination: "",
      startDate: "",
      endDate: "",
      budget: 0,
      cards: [],
      links: [],
    });
  },

  addCard: (card) => {
    get().pushHistory();
    set((s) => ({ cards: [...s.cards, card] }));
    get().scheduleSync();
  },

  updateCard: (id, updates) => {
    get().pushHistory();
    set((s) => ({
      cards: s.cards.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
    get().scheduleSync();
  },

  deleteCard: (id) => {
    get().pushHistory();
    set((s) => ({
      cards: s.cards.filter((c) => c.id !== id),
      links: s.links.filter((l) => l.fromCardId !== id && l.toCardId !== id),
      selectedCardId: s.selectedCardId === id ? null : s.selectedCardId,
      isSidebarOpen: s.selectedCardId === id ? false : s.isSidebarOpen,
    }));
    get().scheduleSync();
  },

  moveCard: (id, newDay, newStartHour, newStartMinute) => {
    get().pushHistory();
    set((s) => ({
      cards: s.cards.map((c) => {
        if (c.id !== id) return c;
        const updated = { ...c, dayIndex: newDay, startHour: newStartHour, startMinute: newStartMinute };
        const daySpan = computeDaySpan(updated);
        return { ...updated, daySpan };
      }),
    }));
    get().scheduleSync();
  },

  resizeCard: (id, newDurationMinutes) => {
    get().pushHistory();
    set((s) => ({
      cards: s.cards.map((c) => {
        if (c.id !== id) return c;
        const daySpan = computeDaySpan({ ...c, durationMinutes: newDurationMinutes });
        return { ...c, durationMinutes: newDurationMinutes, daySpan };
      }),
    }));
    get().scheduleSync();
  },

  setCardDaySpan: (id, daySpan) => {
    get().pushHistory();
    set((s) => ({
      cards: s.cards.map((c) => (c.id === id ? { ...c, daySpan } : c)),
    }));
    get().scheduleSync();
  },

  addLink: (link) => {
    get().pushHistory();
    set((s) => ({ links: [...s.links, link] }));
    get().scheduleSync();
  },

  removeLink: (id) => {
    get().pushHistory();
    set((s) => ({ links: s.links.filter((l) => l.id !== id) }));
    get().scheduleSync();
  },

  addMessage: (message) => {
    set((s) => ({ messages: [...s.messages, message] }));
    get().scheduleSync();
  },

  setStreaming: (isStreaming) => set({ isStreaming }),

  selectCard: (id) =>
    set({ selectedCardId: id, isSidebarOpen: id !== null }),

  closeSidebar: () => set({ isSidebarOpen: false, selectedCardId: null }),

  toggleChat: () => set((s) => ({ isChatCollapsed: !s.isChatCollapsed })),

  pushHistory: () => {
    const { cards, links, history, historyIndex } = get();
    const snapshot: HistorySnapshot = {
      cards: cards.map((c) => ({ ...c })),
      links: links.map((l) => ({ ...l })),
    };
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(snapshot);
    const trimmed = newHistory.slice(-50);
    set({ history: trimmed, historyIndex: trimmed.length - 1 });
  },

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex <= 0) return;
    const newIndex = historyIndex - 1;
    const snapshot = history[newIndex];
    set({
      cards: snapshot.cards.map((c) => ({ ...c })),
      links: snapshot.links.map((l) => ({ ...l })),
      historyIndex: newIndex,
    });
    get().scheduleSync();
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex >= history.length - 1) return;
    const newIndex = historyIndex + 1;
    const snapshot = history[newIndex];
    set({
      cards: snapshot.cards.map((c) => ({ ...c })),
      links: snapshot.links.map((l) => ({ ...l })),
      historyIndex: newIndex,
    });
    get().scheduleSync();
  },

  clearAll: () => {
    get().pushHistory();
    localStorage.removeItem(PERSIST_KEY);
    set({ cards: [], links: [], selectedCardId: null, isSidebarOpen: false });
    get().scheduleSync();
  },

  fetchTripList: async () => {
    try {
      const res = await fetch("/api/trips");
      if (res.ok) {
        const data = await res.json();
        set({ tripList: (data.trips ?? []) as TripSummary[] });
      }
    } catch {
      // network unavailable
    }
  },

  loadTripFull: async (tripId) => {
    // Save current trip before switching
    await get().syncToServer();

    try {
      const res = await fetch(`/api/trips/${tripId}`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data.trip) return;

      const t = data.trip;
      const state = {
        tripId: t.id as string,
        tripTitle: t.title as string,
        destination: t.destination as string,
        startDate: t.startDate as string,
        endDate: t.endDate as string,
        budget: t.budget as number,
        cards: (t.cards ?? []) as TravelCard[],
        links: (t.links ?? []) as CardLink[],
        messages: normalizeMessages((t.messages ?? []) as ChatMessage[]),
        isChatCollapsed: get().isChatCollapsed,
        history: [] as HistorySnapshot[],
        historyIndex: -1,
      };
      persistState(state);
      set(state);
    } catch {
      // network error
    }
  },

  createNewTrip: async () => {
    // Save current trip before starting a new one
    await get().syncToServer();

    set({
      tripId: null,
      tripTitle: "",
      destination: "",
      startDate: "",
      endDate: "",
      budget: 0,
      cards: [],
      links: [],
      messages: [],
      history: [],
      historyIndex: -1,
    });
    localStorage.removeItem(PERSIST_KEY);
  },

  syncToServer: async () => {
    const { tripId, tripTitle, destination, startDate, endDate, budget, cards, links, messages, isChatCollapsed } = get();
    if (!destination || !startDate || !endDate) return;

    const payload = {
      title: tripTitle || "未命名行程",
      destination,
      startDate,
      endDate,
      budget,
      cards: cards.map((c) => ({
        id: c.id,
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
        notes: c.notes,
      })),
      links: links.map((l) => ({
        id: l.id,
        fromCardId: l.fromCardId,
        toCardId: l.toCardId,
      })),
      messages: messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        type: m.type,
        metadata: typeof m.metadata === "string" ? m.metadata : m.metadata ? JSON.stringify(m.metadata) : null,
        timestamp: m.timestamp,
      })),
    };

    // Always persist to localStorage first
    persistState({ tripId, tripTitle, destination, startDate, endDate, budget, cards, links, messages, isChatCollapsed });

    try {
      if (tripId) {
        const putRes = await fetch(`/api/trips/${tripId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!putRes.ok) {
          // If the trip doesn't exist on server (e.g. client-generated ID), create it
          if (putRes.status === 404) {
            const postRes = await fetch("/api/trips", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
            if (postRes.ok) {
              const data = await postRes.json();
              if (data.trip?.id) {
                set({ tripId: data.trip.id });
                persistState({ tripId: data.trip.id, tripTitle, destination, startDate, endDate, budget, cards, links, messages, isChatCollapsed });
              }
              get().fetchTripList();
            } else {
              const detail = await postRes.json().catch(() => ({}));
              console.error("[syncToServer] fallback POST failed:", postRes.status, detail);
            }
          } else {
            console.error("[syncToServer] PUT failed:", putRes.status);
          }
        } else {
          get().fetchTripList();
        }
      } else {
        const res = await fetch("/api/trips", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.trip?.id) {
            set({ tripId: data.trip.id });
          }
          get().fetchTripList();
        } else {
          const detail = await res.json().catch(() => ({}));
          console.error("[syncToServer] POST failed:", res.status, detail);
        }
      }
    } catch (err) {
      console.error("[syncToServer] Network error:", err);
    }
  },

  scheduleSync: () => {
    // Persist to localStorage immediately on every change
    const { tripId, tripTitle, destination, startDate, endDate, budget, cards, links, messages, isChatCollapsed } = get();
    persistState({ tripId, tripTitle, destination, startDate, endDate, budget, cards, links, messages, isChatCollapsed });

    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => get().syncToServer(), 2000);
  },

  loadFromServer: async () => {
    // Restore from localStorage first for instant display
    const local = loadPersistedState();
    if (local && local.destination) {
      set({
        tripId: local.tripId ?? null,
        tripTitle: local.tripTitle ?? "",
        destination: local.destination,
        startDate: local.startDate ?? "",
        endDate: local.endDate ?? "",
        budget: local.budget ?? 0,
        cards: local.cards ?? [],
        links: local.links ?? [],
        messages: normalizeMessages(local.messages ?? []),
        isChatCollapsed: local.isChatCollapsed ?? false,
        history: [],
        historyIndex: -1,
      });
    }

    // Then try server for fresher data
    try {
      const res = await fetch("/api/trips");
      if (!res.ok) {
        console.error("[loadFromServer] GET /api/trips failed:", res.status);
        return;
      }
      const data = await res.json();
      const trips = (data.trips ?? []) as TripSummary[];
      set({ tripList: trips });

      if (!trips.length) return;

      const latest = trips[0];

      // If local has a different tripId from server's latest, keep local
      // (local trip was modified by AI but not yet synced to server)
      if (local?.tripId && local.tripId !== latest.id) {
        // Try to sync local trip to server (it may be newer)
        get().syncToServer();
        return;
      }

      const detailRes = await fetch(`/api/trips/${latest.id}`);
      if (!detailRes.ok) {
        console.error("[loadFromServer] GET trip detail failed:", detailRes.status);
        return;
      }
      const detail = await detailRes.json();
      if (!detail.trip) return;

      // Server data wins for same trip or when no local trip
      const serverState = {
        tripId: detail.trip.id as string,
        tripTitle: detail.trip.title as string,
        destination: detail.trip.destination as string,
        startDate: detail.trip.startDate as string,
        endDate: detail.trip.endDate as string,
        budget: detail.trip.budget as number,
        cards: (detail.trip.cards ?? []) as TravelCard[],
        links: (detail.trip.links ?? []) as CardLink[],
        messages: normalizeMessages((detail.trip.messages ?? []) as ChatMessage[]),
        isChatCollapsed: get().isChatCollapsed,
      };
      persistState(serverState);
      set({ ...serverState, history: [], historyIndex: -1 });
    } catch (err) {
      console.error("[loadFromServer] Network error:", err);
    }
  },
}));

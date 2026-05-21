import { create } from "zustand";
import type { TravelCard, CardLink, ChatMessage, HistorySnapshot } from "@/lib/types";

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

  history: HistorySnapshot[];
  historyIndex: number;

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
  history: [],
  historyIndex: -1,

  setTrip: (trip) =>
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
    }),

  resetTrip: () =>
    set({
      tripId: null,
      tripTitle: "",
      destination: "",
      startDate: "",
      endDate: "",
      budget: 0,
      cards: [],
      links: [],
    }),

  addCard: (card) => {
    get().pushHistory();
    set((s) => ({ cards: [...s.cards, card] }));
  },

  updateCard: (id, updates) => {
    get().pushHistory();
    set((s) => ({
      cards: s.cards.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
  },

  deleteCard: (id) => {
    get().pushHistory();
    set((s) => ({
      cards: s.cards.filter((c) => c.id !== id),
      links: s.links.filter((l) => l.fromCardId !== id && l.toCardId !== id),
      selectedCardId: s.selectedCardId === id ? null : s.selectedCardId,
      isSidebarOpen: s.selectedCardId === id ? false : s.isSidebarOpen,
    }));
  },

  moveCard: (id, newDay, newStartHour, newStartMinute) => {
    get().pushHistory();
    set((s) => ({
      cards: s.cards.map((c) =>
        c.id === id ? { ...c, dayIndex: newDay, startHour: newStartHour, startMinute: newStartMinute } : c,
      ),
    }));
  },

  resizeCard: (id, newDurationMinutes) => {
    get().pushHistory();
    set((s) => ({
      cards: s.cards.map((c) =>
        c.id === id ? { ...c, durationMinutes: newDurationMinutes } : c,
      ),
    }));
  },

  setCardDaySpan: (id, daySpan) => {
    get().pushHistory();
    set((s) => ({
      cards: s.cards.map((c) => (c.id === id ? { ...c, daySpan } : c)),
    }));
  },

  addLink: (link) => {
    get().pushHistory();
    set((s) => ({ links: [...s.links, link] }));
  },

  removeLink: (id) => {
    get().pushHistory();
    set((s) => ({ links: s.links.filter((l) => l.id !== id) }));
  },

  addMessage: (message) =>
    set((s) => ({ messages: [...s.messages, message] })),

  setStreaming: (isStreaming) => set({ isStreaming }),

  selectCard: (id) =>
    set({ selectedCardId: id, isSidebarOpen: id !== null }),

  closeSidebar: () => set({ isSidebarOpen: false, selectedCardId: null }),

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
  },

  clearAll: () => {
    get().pushHistory();
    set({ cards: [], links: [], selectedCardId: null, isSidebarOpen: false });
  },
}));

import { describe, it, expect, beforeEach } from "vitest";
import { useAppStore } from "../store";

function resetStore() {
  useAppStore.setState({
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
    scrollToTodaySignal: 0,
    tripList: [],
  });
}

const sampleCard = {
  id: "card-1",
  tripPlanId: "",
  title: "东京塔",
  category: "sightseeing" as const,
  dayIndex: 0,
  daySpan: 1,
  startHour: 9,
  startMinute: 0,
  durationMinutes: 60,
  location: "东京",
  description: "",
  cost: 0,
  notes: "",
  createdAt: "",
  updatedAt: "",
};

describe("store: addCard", () => {
  beforeEach(() => resetStore());

  it("adds a card", () => {
    useAppStore.getState().addCard(sampleCard);
    expect(useAppStore.getState().cards).toHaveLength(1);
    expect(useAppStore.getState().cards[0].title).toBe("东京塔");
  });

  it("pushes history on add", () => {
    useAppStore.getState().addCard(sampleCard);
    expect(useAppStore.getState().history.length).toBe(1);
  });
});

describe("store: deleteCard", () => {
  beforeEach(() => resetStore());

  it("deletes a card", () => {
    useAppStore.getState().addCard(sampleCard);
    useAppStore.getState().deleteCard("card-1");
    expect(useAppStore.getState().cards).toHaveLength(0);
  });

  it("clears selectedCardId when deleting selected card", () => {
    useAppStore.getState().addCard(sampleCard);
    useAppStore.getState().selectCard("card-1");
    useAppStore.getState().deleteCard("card-1");
    expect(useAppStore.getState().selectedCardId).toBeNull();
  });
});

describe("store: undo / redo", () => {
  beforeEach(() => resetStore());

  it("undo restores previous state", () => {
    useAppStore.getState().addCard(sampleCard);
    const secondCard = { ...sampleCard, id: "card-2", title: "浅草寺" };
    useAppStore.getState().addCard(secondCard);
    expect(useAppStore.getState().cards).toHaveLength(2);
    // undo goes to history[0] = state before first add = empty
    useAppStore.getState().undo();
    expect(useAppStore.getState().cards).toHaveLength(0);
    // redo restores history[1] = state before second add = 1 card
    useAppStore.getState().redo();
    expect(useAppStore.getState().cards).toHaveLength(1);
    expect(useAppStore.getState().cards[0].title).toBe("东京塔");
  });

  it("redo is no-op at end of history", () => {
    useAppStore.getState().addCard(sampleCard);
    useAppStore.getState().redo();
    expect(useAppStore.getState().cards).toHaveLength(1);
  });

  it("undo is no-op at beginning of history", () => {
    useAppStore.getState().undo();
    expect(useAppStore.getState().historyIndex).toBe(-1);
  });

  it("redo is no-op at end of history", () => {
    useAppStore.getState().addCard(sampleCard);
    useAppStore.getState().redo();
    expect(useAppStore.getState().cards).toHaveLength(1);
  });
});

describe("store: selectCard / closeSidebar", () => {
  beforeEach(() => resetStore());

  it("selectCard opens sidebar", () => {
    useAppStore.getState().selectCard("card-1");
    expect(useAppStore.getState().isSidebarOpen).toBe(true);
    expect(useAppStore.getState().selectedCardId).toBe("card-1");
  });

  it("closeSidebar deselects and closes", () => {
    useAppStore.getState().selectCard("card-1");
    useAppStore.getState().closeSidebar();
    expect(useAppStore.getState().isSidebarOpen).toBe(false);
    expect(useAppStore.getState().selectedCardId).toBeNull();
  });
});

describe("store: updateCard", () => {
  beforeEach(() => resetStore());

  it("merges partial updates", () => {
    useAppStore.getState().addCard(sampleCard);
    useAppStore.getState().updateCard("card-1", { title: "浅草寺", cost: 500 });
    const card = useAppStore.getState().cards[0];
    expect(card.title).toBe("浅草寺");
    expect(card.cost).toBe(500);
    expect(card.location).toBe("东京"); // unchanged
  });
});

describe("store: moveCard", () => {
  beforeEach(() => resetStore());

  it("updates day and time", () => {
    useAppStore.getState().addCard(sampleCard);
    useAppStore.getState().moveCard("card-1", 2, 14, 30);
    const card = useAppStore.getState().cards[0];
    expect(card.dayIndex).toBe(2);
    expect(card.startHour).toBe(14);
    expect(card.startMinute).toBe(30);
  });
});

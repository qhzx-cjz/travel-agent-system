import { describe, it, expect } from "vitest";
import { computeStackRows } from "../stack";
import type { TravelCard } from "@/lib/types";

function makeCard(overrides: Partial<TravelCard> = {}): TravelCard {
  return {
    id: "test-1",
    tripPlanId: "",
    title: "Test",
    category: "sightseeing",
    dayIndex: 0,
    daySpan: 1,
    startHour: 9,
    startMinute: 0,
    durationMinutes: 60,
    location: "",
    description: "",
    cost: 0,
    notes: "",
    createdAt: "",
    updatedAt: "",
    ...overrides,
  };
}

describe("computeStackRows", () => {
  it("returns empty result for empty cards array", () => {
    const result = computeStackRows([]);
    expect(result.rowCount).toBe(0);
    expect(result.rows.size).toBe(0);
  });

  it("places single card at row 0", () => {
    const card = makeCard({ id: "a" });
    const result = computeStackRows([card]);
    expect(result.rows.get("a")).toBe(0);
    expect(result.rowCount).toBe(1);
  });

  it("places two non-overlapping cards on same row", () => {
    const a = makeCard({ id: "a", startHour: 9, startMinute: 0, durationMinutes: 60 });
    const b = makeCard({ id: "b", startHour: 10, startMinute: 0, durationMinutes: 60 });
    const result = computeStackRows([a, b]);
    expect(result.rows.get("a")).toBe(0);
    expect(result.rows.get("b")).toBe(0);
    expect(result.rowCount).toBe(1);
  });

  it("places two overlapping cards on different rows", () => {
    const a = makeCard({ id: "a", startHour: 9, startMinute: 0, durationMinutes: 90 });
    const b = makeCard({ id: "b", startHour: 9, startMinute: 30, durationMinutes: 60 });
    const result = computeStackRows([a, b]);
    expect(result.rows.get("a")).not.toBe(result.rows.get("b"));
    expect(result.rowCount).toBe(2);
  });

  it("sorts by category priority when time matches", () => {
    const transport = makeCard({ id: "t", category: "transport", startHour: 9, startMinute: 0, durationMinutes: 60 });
    const sightseeing = makeCard({ id: "s", category: "sightseeing", startHour: 9, startMinute: 0, durationMinutes: 60 });
    const result = computeStackRows([sightseeing, transport]);
    // transport has higher priority (lower index in STACK_PRIORITY), so sorts first
    const firstEntry = [...result.rows.entries()][0];
    expect(firstEntry[0]).toBe("t");
  });

  it("reuses freed rows", () => {
    const a = makeCard({ id: "a", startHour: 9, startMinute: 0, durationMinutes: 30 });
    const b = makeCard({ id: "b", startHour: 9, startMinute: 15, durationMinutes: 30 });
    const c = makeCard({ id: "c", startHour: 10, startMinute: 0, durationMinutes: 30 });
    // a and b overlap (different rows), c starts after a ends (reuses a's row)
    const result = computeStackRows([a, b, c]);
    expect(result.rows.get("c")).toBe(result.rows.get("a"));
  });
});

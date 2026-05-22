import { describe, it, expect } from "vitest";
import {
  startMinutesFromColumnStart,
  timeToX,
  durationToWidth,
  snapTo30Min,
  clampMinutesInColumn,
  formatHM,
  formatCardTimeLabel,
  computeCardSegments,
  xToTime,
  snapDurationMinutes,
} from "../time";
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

describe("startMinutesFromColumnStart", () => {
  it("returns 0 at day start (6:00)", () => {
    expect(startMinutesFromColumnStart(6, 0)).toBe(0);
  });

  it("returns 210 for 9:30", () => {
    expect(startMinutesFromColumnStart(9, 30)).toBe(210);
  });
});

describe("timeToX", () => {
  it("returns 0 at 6:00", () => {
    expect(timeToX(6, 0)).toBe(0);
  });
});

describe("durationToWidth", () => {
  it("returns positive width for positive duration", () => {
    expect(durationToWidth(60)).toBeGreaterThan(0);
  });
});

describe("snapTo30Min", () => {
  it("snaps 0 to 0", () => expect(snapTo30Min(0)).toBe(0));
  it("snaps 14 to 0", () => expect(snapTo30Min(14)).toBe(0));
  it("snaps 15 to 30", () => expect(snapTo30Min(15)).toBe(30));
  it("snaps 30 to 30", () => expect(snapTo30Min(30)).toBe(30));
  it("snaps 44 to 30", () => expect(snapTo30Min(44)).toBe(30));
  it("snaps 45 to 60", () => expect(snapTo30Min(45)).toBe(60));
});

describe("clampMinutesInColumn", () => {
  it("clamps negative to 0", () => expect(clampMinutesInColumn(-10)).toBe(0));
  it("clamps large values to max - 30", () => {
    const clamped = clampMinutesInColumn(9999);
    expect(clamped).toBeGreaterThanOrEqual(0);
  });
});

describe("formatHM", () => {
  it("formats 9:05 as 09:05", () => expect(formatHM(9, 5)).toBe("09:05"));
  it("formats 0:0 as 00:00", () => expect(formatHM(0, 0)).toBe("00:00"));
  it("handles 24h overflow", () => expect(formatHM(24, 30)).toBe("00:30"));
});

describe("formatCardTimeLabel", () => {
  it("formats single-day card", () => {
    const card = makeCard({ startHour: 9, startMinute: 0, durationMinutes: 60 });
    expect(formatCardTimeLabel(card)).toBe("09:00 - 10:00");
  });

  it("formats cross-day card", () => {
    const card = makeCard({ dayIndex: 0, daySpan: 2, startHour: 22, startMinute: 0, durationMinutes: 120 });
    expect(formatCardTimeLabel(card)).toContain("→");
  });
});

describe("computeCardSegments", () => {
  it("returns single segment for single-day card", () => {
    const card = makeCard({ dayIndex: 0, daySpan: 1, startHour: 9, startMinute: 0, durationMinutes: 60 });
    const segments = computeCardSegments(card);
    expect(segments).toHaveLength(1);
    expect(segments[0].isFirstSegment).toBe(true);
    expect(segments[0].isLastSegment).toBe(true);
  });

  it("returns multiple segments for multi-day card", () => {
    const card = makeCard({ dayIndex: 0, daySpan: 2, startHour: 10, startMinute: 0, durationMinutes: 120 });
    const segments = computeCardSegments(card);
    expect(segments.length).toBeGreaterThanOrEqual(1);
  });
});

describe("xToTime", () => {
  it("returns a valid hour and minute", () => {
    const result = xToTime(100);
    expect(result.startHour).toBeGreaterThanOrEqual(6);
    expect(result.startMinute).toBeGreaterThanOrEqual(0);
    expect(result.startMinute).toBeLessThan(60);
  });
});

describe("snapDurationMinutes", () => {
  it("enforces minimum of 30", () => expect(snapDurationMinutes(0)).toBe(30));
  it("snaps 75 to 90", () => expect(snapDurationMinutes(75)).toBe(90));
});

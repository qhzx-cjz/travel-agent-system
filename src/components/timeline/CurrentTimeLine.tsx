"use client";

import { useEffect, useState, useContext } from "react";
import dayjs from "dayjs";
import { timeToX, TIMELINE_DIMENSIONS } from "@/lib/utils/time";
import { TimelineContext } from "@/lib/contexts/TimelineContext";

interface CurrentTimeLineProps {
  date: string;
}

export function CurrentTimeLine({ date }: CurrentTimeLineProps) {
  const [now, setNow] = useState(() => dayjs());
  const { hourWidth } = useContext(TimelineContext);

  useEffect(() => {
    const id = setInterval(() => setNow(dayjs()), 60_000);
    return () => clearInterval(id);
  }, []);

  if (!now.isSame(dayjs(date), "day")) return null;

  const hour = now.hour();
  const minute = now.minute();
  const adjustedHour = hour < TIMELINE_DIMENSIONS.dayStartHour ? hour + 24 : hour;
  const windowEnd =
    TIMELINE_DIMENSIONS.dayStartHour + TIMELINE_DIMENSIONS.dayHoursVisible;
  if (adjustedHour >= windowEnd) return null;

  const x = timeToX(adjustedHour, minute, hourWidth);

  return (
    <div
      className="pointer-events-none absolute top-0 z-20 h-full w-px bg-red-400"
      style={{ left: x }}
    >
      <div className="absolute -left-1 -top-1 h-2 w-2 rounded-full bg-red-400" />
    </div>
  );
}

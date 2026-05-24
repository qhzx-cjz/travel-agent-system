import { memo } from "react";
import dayjs from "dayjs";

interface DayHeaderProps {
  dayIndex: number;
  date: string;
  totalCost: number;
  isToday: boolean;
}

const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

export const DayHeader = memo(function DayHeader({
  dayIndex,
  date,
  totalCost,
  isToday,
}: DayHeaderProps) {
  const d = dayjs(date);
  const month = d.month() + 1;
  const day = d.date();
  const weekday = WEEKDAYS[d.day()];

  return (
    <div
      className={`sticky top-0 z-10 flex h-12 items-center justify-between border-b border-[#e5e7eb] px-3 ${
        isToday ? "bg-[#eef2ff]" : "bg-white"
      }`}
    >
      <div className="flex items-baseline gap-2">
        <span className={`text-xs font-semibold ${isToday ? "text-[#4f7cff]" : "text-[#64748b]"}`}>
          Day {dayIndex + 1}
        </span>
        <span className="text-[11px] text-[#94a3b8]">
          {month}月{day}日 {weekday}
        </span>
      </div>
      {totalCost > 0 && (
        <span className="text-[10px] font-medium tabular-nums text-[#64748b]">
          ¥{totalCost.toLocaleString()}
        </span>
      )}
    </div>
  );
});

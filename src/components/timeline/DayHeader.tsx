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
      className={`sticky top-0 z-10 flex h-12 items-center justify-between border-b border-[#e5e0d8] px-3 ${
        isToday ? "bg-amber-50" : "bg-white"
      }`}
    >
      <div className="flex items-baseline gap-2">
        <span className={`text-xs font-semibold ${isToday ? "text-amber-700" : "text-[#5c4a2e]"}`}>
          Day {dayIndex + 1}
        </span>
        <span className="text-[11px] text-[#8b7355]">
          {month}月{day}日 {weekday}
        </span>
      </div>
      {totalCost > 0 && (
        <span className="text-[10px] font-medium tabular-nums text-[#8b7355]">
          ¥{totalCost.toLocaleString()}
        </span>
      )}
    </div>
  );
});

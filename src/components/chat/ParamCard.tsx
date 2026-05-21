"use client";

const LABELS: Record<string, string> = {
  destination: "目的地",
  startDate: "出发日期",
  endDate: "返回日期",
  budget: "预算",
  travelers: "人数",
  preferences: "偏好",
};

interface ParamCardProps {
  params: Record<string, unknown>;
}

export function ParamCard({ params }: ParamCardProps) {
  const entries = Object.entries(params).filter(
    ([key]) => key in LABELS && params[key] != null,
  );

  if (entries.length === 0) return null;

  return (
    <div className="max-w-[85%] rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
      <p className="mb-2.5 text-xs font-semibold text-amber-700">已识别的行程参数</p>
      <div className="space-y-2">
        {entries.map(([key, value]) => (
          <div key={key} className="flex items-baseline gap-2 text-sm">
            <span className="shrink-0 text-xs text-amber-500">{LABELS[key]}</span>
            <span className="font-medium text-[#5c4a2e]">
              {Array.isArray(value) ? (value as string[]).join("、") : String(value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

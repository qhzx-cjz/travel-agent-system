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
    <div className="max-w-[85%] rounded-2xl border border-[#0078D4]/15 bg-[#0078D4]/3 p-4 shadow-sm backdrop-blur-sm">
      <p className="mb-2.5 text-xs font-semibold text-[#0078D4]">已识别的行程参数</p>
      <div className="space-y-2">
        {entries.map(([key, value]) => (
          <div key={key} className="flex items-baseline gap-2 text-sm">
            <span className="shrink-0 text-xs text-[#0078D4]/70">{LABELS[key]}</span>
            <span className="font-medium text-[#1D1D1F]">
              {Array.isArray(value) ? (value as string[]).join("、") : String(value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface EmptyStateProps {
  isLoading?: boolean;
}

export function EmptyState({ isLoading = false }: EmptyStateProps) {
  return (
    <div className="flex flex-1 items-center justify-center bg-[#f7f8fa]">
      <div className="flex max-w-sm flex-col items-center text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#eef2ff]">
          {isLoading ? (
            <div className="flex items-center gap-1.5">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-2.5 w-2.5 rounded-full bg-[#4f7cff]"
                  style={{ animation: `bounce 0.6s ${i * 0.15}s infinite ease-in-out` }}
                />
              ))}
            </div>
          ) : (
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#4f7cff"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </div>
        <h3 className="mb-1.5 text-base font-semibold text-[#1a1a2e]">
          {isLoading ? "正在为你规划行程..." : "还没有行程"}
        </h3>
        <p className="text-sm leading-relaxed text-[#64748b]">
          {isLoading
            ? "AI 正在根据你的需求生成最优行程方案"
            : (
              <>
                在左侧对话框中告诉我你的目的地、日期和预算，
                <br />
                我会为你规划一份完整的行程方案。
              </>
            )}
        </p>

        <style>{`
          @keyframes bounce {
            0%, 100% { transform: translateY(0); opacity: 0.3; }
            50% { transform: translateY(-10px); opacity: 1; }
          }
        `}</style>
      </div>
    </div>
  );
}

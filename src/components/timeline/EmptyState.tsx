export function EmptyState() {
  return (
    <div className="flex flex-1 items-center justify-center bg-[#faf9f6]">
      <div className="flex max-w-sm flex-col items-center text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100">
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#d97706"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </div>
        <h3 className="mb-1.5 text-base font-semibold text-[#1a1a1a]">
          还没有行程
        </h3>
        <p className="text-sm leading-relaxed text-[#8b7355]">
          在左侧对话框中告诉我你的目的地、日期和预算，
          <br />
          我会为你规划一份完整的行程方案。
        </p>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function LoginPage() {
  const [tab, setTab] = useState<"login" | "register">("login");

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-[480px] shrink-0 flex-col justify-between bg-[#0f172a] p-12 lg:flex">
        <div>
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4f7cff]/20">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4f7cff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
            </div>
            <span className="text-xl font-bold text-white tracking-tight">TravelAI</span>
          </div>
          <h1 className="mt-16 text-4xl font-bold leading-tight text-white">
            智能旅游规划
            <br />
            <span className="text-[#4f7cff]">AI 驱动</span>
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-[#94a3b8]">
            自然语言描述你的旅行需求，AI 自动生成个性化行程方案。可视化拖拽编辑，让每一次出发都从容。
          </p>
          <div className="mt-12 flex gap-6">
            <div>
              <div className="text-2xl font-bold text-white">3x</div>
              <div className="mt-1 text-sm text-[#64748b]">规划效率提升</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">100+</div>
              <div className="mt-1 text-sm text-[#64748b]">目的地覆盖</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">5min</div>
              <div className="mt-1 text-sm text-[#64748b]">出方案时间</div>
            </div>
          </div>
        </div>
        <div className="text-sm text-[#475569]">
          规划你的下一次冒险
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center bg-[#f7f8fa] px-6">
        <div className="w-full max-w-[400px]">
          <div className="mb-10 text-center lg:hidden">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#4f7cff]/10">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4f7cff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#1a1a2e]">
              智能旅游规划
            </h1>
            <p className="mt-2 text-sm text-[#64748b]">
              AI 驱动的行程规划，让每一次出发都从容
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-sm">
            <div className="flex">
              <button
                onClick={() => setTab("login")}
                className={`flex-1 py-3.5 text-sm font-medium transition-all duration-200 ${
                  tab === "login"
                    ? "bg-white text-[#1a1a2e] shadow-[inset_0_-2px_0_0_#4f7cff]"
                    : "bg-[#f8fafc] text-[#94a3b8] hover:text-[#64748b]"
                }`}
              >
                登录
              </button>
              <button
                onClick={() => setTab("register")}
                className={`flex-1 py-3.5 text-sm font-medium transition-all duration-200 ${
                  tab === "register"
                    ? "bg-white text-[#1a1a2e] shadow-[inset_0_-2px_0_0_#4f7cff]"
                    : "bg-[#f8fafc] text-[#94a3b8] hover:text-[#64748b]"
                }`}
              >
                注册
              </button>
            </div>

            <div className="px-6 pb-6 pt-5">
              {tab === "login" ? (
                <LoginForm onSwitchToRegister={() => setTab("register")} />
              ) : (
                <RegisterForm onSwitchToLogin={() => setTab("login")} />
              )}
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-[#94a3b8]">
            规划你的下一次冒险
          </p>
        </div>
      </div>
    </div>
  );
}

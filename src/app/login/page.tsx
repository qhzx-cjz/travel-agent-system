"use client";

import { useState } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function LoginPage() {
  const [tab, setTab] = useState<"login" | "register">("login");

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#F0F4FA] via-[#F5F5F7] to-[#EFF6FC]">
      <div className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: "radial-gradient(circle at 20% 50%, #0078D4 1px, transparent 1px), radial-gradient(circle at 80% 20%, #0078D4 1px, transparent 1px)",
          backgroundSize: "60px 60px, 80px 80px",
        }}
      />

      <div className="relative w-full max-w-[420px] px-6">
        <div className="mb-10 text-center animate-fade-in">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0078D4]/10">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0078D4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1D1D1F]">
            智能旅游规划
          </h1>
          <p className="mt-2 text-sm text-[#616161]">
            AI 驱动的行程规划，让每一次出发都从容
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-black/[0.10] bg-white/85 backdrop-blur-xl shadow-md animate-fade-in">
          <div className="flex">
            <button
              onClick={() => setTab("login")}
              className={`flex-1 py-3.5 text-sm font-medium transition-all duration-200 ${
                tab === "login"
                  ? "bg-white text-[#1D1D1F] shadow-[inset_0_-2px_0_0_#0078D4]"
                  : "bg-[#F5F5F7] text-[#616161] hover:text-[#1D1D1F]"
              }`}
            >
              登录
            </button>
            <button
              onClick={() => setTab("register")}
              className={`flex-1 py-3.5 text-sm font-medium transition-all duration-200 ${
                tab === "register"
                  ? "bg-white text-[#1D1D1F] shadow-[inset_0_-2px_0_0_#0078D4]"
                  : "bg-[#F5F5F7] text-[#616161] hover:text-[#1D1D1F]"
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

        <p className="mt-6 text-center text-xs text-[#8E8E93]">
          规划你的下一次冒险
        </p>
      </div>
    </div>
  );
}

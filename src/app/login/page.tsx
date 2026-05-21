"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"login" | "register">("login");

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#faf9f6]">
      <div className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: "radial-gradient(circle at 20% 50%, #d97706 1px, transparent 1px), radial-gradient(circle at 80% 20%, #d97706 1px, transparent 1px)",
          backgroundSize: "60px 60px, 80px 80px",
        }}
      />

      <div className="relative w-full max-w-[420px] px-6">
        <div className="mb-10 text-center animate-fade-in">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1a1a1a]">
            智能旅游规划
          </h1>
          <p className="mt-2 text-sm text-[#8b7355]">
            AI 驱动的行程规划，让每一次出发都从容
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#e5e0d8] bg-white shadow-sm animate-fade-in">
          <div className="flex">
            <button
              onClick={() => setTab("login")}
              className={`flex-1 py-3.5 text-sm font-medium transition-all duration-200 ${
                tab === "login"
                  ? "bg-white text-[#1a1a1a] shadow-[inset_0_-2px_0_0_#d97706]"
                  : "bg-[#faf9f6] text-[#8b7355] hover:text-[#5c4a2e]"
              }`}
            >
              登录
            </button>
            <button
              onClick={() => setTab("register")}
              className={`flex-1 py-3.5 text-sm font-medium transition-all duration-200 ${
                tab === "register"
                  ? "bg-white text-[#1a1a1a] shadow-[inset_0_-2px_0_0_#d97706]"
                  : "bg-[#faf9f6] text-[#8b7355] hover:text-[#5c4a2e]"
              }`}
            >
              注册
            </button>
          </div>

          <div className="px-6 pb-6 pt-5">
            {tab === "login" ? (
              <LoginForm
                onSuccess={() => router.push("/")}
                onSwitchToRegister={() => setTab("register")}
              />
            ) : (
              <RegisterForm
                onSuccess={() => router.push("/")}
                onSwitchToLogin={() => setTab("login")}
              />
            )}
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[#c4b99a]">
          规划你的下一次冒险
        </p>
      </div>
    </div>
  );
}

function LoginForm({
  onSuccess,
  onSwitchToRegister,
}: {
  onSuccess: () => void;
  onSwitchToRegister: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (result?.error) { setError("邮箱或密码不正确"); return; }
    onSuccess();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}
      <InputField label="邮箱" type="email" value={email} onChange={setEmail} placeholder="user@example.com" icon="mail" />
      <InputField label="密码" type="password" value={password} onChange={setPassword} placeholder="••••••••" icon="lock" />
      <button type="submit" disabled={loading} className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-amber-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50">
        {loading ? "登录中..." : "登录"}
      </button>
      <p className="text-center text-sm text-[#8b7355]">
        还没有账号？{" "}
        <button type="button" onClick={onSwitchToRegister} className="font-medium text-amber-600 underline underline-offset-2 transition-colors hover:text-amber-700">立即注册</button>
      </p>
    </form>
  );
}

function RegisterForm({
  onSuccess,
  onSwitchToLogin,
}: {
  onSuccess: () => void;
  onSwitchToLogin: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) { setError("两次密码不一致"); return; }
    setLoading(true);
    const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, confirmPassword }) });
    const data = await res.json();
    setLoading(false);
    if (!data.success) { setError(data.error); return; }
    const signInResult = await signIn("credentials", { email, password, redirect: false });
    if (signInResult?.error) { setError("注册成功但自动登录失败，请手动登录"); onSwitchToLogin(); return; }
    onSuccess();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}
      <InputField label="邮箱" type="email" value={email} onChange={setEmail} placeholder="user@example.com" icon="mail" />
      <InputField label="密码" type="password" value={password} onChange={setPassword} placeholder="至少 8 位，含字母和数字" icon="lock" />
      <InputField label="确认密码" type="password" value={confirmPassword} onChange={setConfirmPassword} placeholder="再次输入密码" icon="lock" />
      <button type="submit" disabled={loading} className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-amber-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50">
        {loading ? "注册中..." : "创建账号"}
      </button>
      <p className="text-center text-sm text-[#8b7355]">
        已有账号？{" "}
        <button type="button" onClick={onSwitchToLogin} className="font-medium text-amber-600 underline underline-offset-2 transition-colors hover:text-amber-700">去登录</button>
      </p>
    </form>
  );
}

function InputField({ label, type, value, onChange, placeholder, icon }: {
  label: string; type: string; value: string; onChange: (v: string) => void; placeholder: string; icon: "mail" | "lock";
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-[#5c4a2e]">{label}</label>
      <div className="relative">
        {icon === "mail" ? (
          <svg className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c4b99a]" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>
        ) : (
          <svg className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c4b99a]" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
        )}
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-[#e5e0d8] bg-[#faf9f6] py-2.5 pl-10 pr-4 text-sm text-[#1a1a1a] placeholder:text-[#c4b99a] transition-all focus:border-amber-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-50"
          placeholder={placeholder} required />
      </div>
    </div>
  );
}

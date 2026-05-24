"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { InputField } from "./InputField";

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

export function RegisterForm({ onSwitchToLogin }: RegisterFormProps) {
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

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, confirmPassword }),
      });
      const data = await res.json();
      if (!data.success) { setError(data.error ?? "注册失败"); setLoading(false); return; }

      const signInResult = await signIn("credentials", { email, password, redirect: false });
      if (signInResult?.error) { setError("注册成功但自动登录失败，请手动登录"); setLoading(false); onSwitchToLogin(); return; }

      window.location.href = "/";
    } catch {
      setError("注册失败，请检查网络连接");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}
      <InputField label="邮箱" type="email" value={email} onChange={setEmail} placeholder="user@example.com" icon="mail" />
      <InputField label="密码" type="password" value={password} onChange={setPassword} placeholder="至少 8 位，含字母和数字" icon="lock" />
      <InputField label="确认密码" type="password" value={confirmPassword} onChange={setConfirmPassword} placeholder="再次输入密码" icon="lock" />
      <button type="submit" disabled={loading} className="w-full rounded-lg bg-[#4f7cff] py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#3b6aee] hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50">
        {loading ? "注册中..." : "创建账号"}
      </button>
      <p className="text-center text-sm text-[#64748b]">
        已有账号？{" "}
        <button type="button" onClick={onSwitchToLogin} className="font-medium text-[#4f7cff] underline underline-offset-2 transition-colors hover:text-[#3b6aee]">去登录</button>
      </p>
    </form>
  );
}

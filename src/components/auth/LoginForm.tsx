"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { InputField } from "./InputField";

interface LoginFormProps {
  onSwitchToRegister: () => void;
}

export function LoginForm({ onSwitchToRegister }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("邮箱或密码不正确");
        setLoading(false);
        return;
      }

      window.location.href = "/";
    } catch {
      setError("登录失败，请检查网络连接");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}
      <InputField label="邮箱" type="email" value={email} onChange={setEmail} placeholder="user@example.com" icon="mail" />
      <InputField label="密码" type="password" value={password} onChange={setPassword} placeholder="••••••••" icon="lock" />
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-[#4f7cff] py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#3b6aee] hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "登录中..." : "登录"}
      </button>
      <p className="text-center text-sm text-[#64748b]">
        还没有账号？{" "}
        <button type="button" onClick={onSwitchToRegister} className="font-medium text-[#4f7cff] underline underline-offset-2 transition-colors hover:text-[#3b6aee]">
          立即注册
        </button>
      </p>
    </form>
  );
}

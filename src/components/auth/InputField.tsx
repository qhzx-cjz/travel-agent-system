"use client";

import { useState } from "react";

interface InputFieldProps {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  icon: "mail" | "lock";
}

export function InputField({ label, type, value, onChange, placeholder, icon }: InputFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-[#475569]">{label}</label>
      <div className="relative">
        {icon === "mail" ? (
          <svg className={`absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors ${focused ? "text-[#4f7cff]" : "text-[#94a3b8]"}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>
        ) : (
          <svg className={`absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors ${focused ? "text-[#4f7cff]" : "text-[#94a3b8]"}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
        )}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="w-full rounded-lg border border-[#e2e8f0] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1a1a2e] placeholder:text-[#94a3b8] transition-all focus:border-[#4f7cff] focus:outline-none focus:ring-4 focus:ring-[#4f7cff]/10"
          placeholder={placeholder}
          required
        />
      </div>
    </div>
  );
}

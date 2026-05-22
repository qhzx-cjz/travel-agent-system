"use client";

interface InputFieldProps {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  icon: "mail" | "lock";
}

export function InputField({ label, type, value, onChange, placeholder, icon }: InputFieldProps) {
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

import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";

type FieldShellProps = {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
};

export function FieldShell({ label, hint, error, children }: FieldShellProps) {
  return (
    <label className="grid content-start gap-2 text-sm font-semibold text-red-50">
      <span className="tracking-wide">{label}</span>
      {hint ? <span className="-mt-1 text-xs font-normal leading-5 text-[var(--muted)]">{hint}</span> : null}
      {children}
      {error ? <span className="text-xs font-bold text-red-400">{error}</span> : null}
    </label>
  );
}

const controlClassName =
  "min-h-12 w-full rounded-2xl border border-red-900/50 bg-black/80 px-4 py-3 text-base text-white outline-none transition placeholder:text-zinc-500";

export function TextInput({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${controlClassName} cursor-text ${className}`} {...props} />;
}

export function TextArea({ className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${controlClassName} min-h-32 cursor-text resize-y ${className}`} {...props} />;
}

export function Select({ className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="relative block">
      <select
        className={`${controlClassName} appearance-none cursor-pointer pr-11 ${className}`}
        {...props}
      />
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400"
        strokeWidth={2.25}
      />
    </span>
  );
}

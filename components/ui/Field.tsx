import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

type FieldShellProps = {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
};

export function FieldShell({ label, hint, error, children }: FieldShellProps) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-red-50">
      <span className="tracking-wide">{label}</span>
      {children}
      {hint ? <span className="text-xs font-normal leading-5 text-[var(--muted)]">{hint}</span> : null}
      {error ? <span className="text-xs font-bold text-red-400">{error}</span> : null}
    </label>
  );
}

const controlClassName =
  "min-h-12 w-full rounded-2xl border border-red-900/50 bg-black/80 px-4 py-3 text-base text-white outline-none transition placeholder:text-zinc-500 focus:border-red-500";

export function TextInput({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${controlClassName} ${className}`} {...props} />;
}

export function TextArea({ className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${controlClassName} min-h-32 resize-y ${className}`} {...props} />;
}

export function Select({ className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={`${controlClassName} ${className}`} {...props} />;
}

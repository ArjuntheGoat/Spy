import type { HTMLAttributes } from "react";

export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <section
      className={`rounded-3xl border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/25 backdrop-blur ${className}`}
      {...props}
    />
  );
}

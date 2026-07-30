import type { HTMLAttributes } from "react";

export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <section className={`surface rounded-[1.75rem] p-5 sm:p-6 ${className}`} {...props} />;
}

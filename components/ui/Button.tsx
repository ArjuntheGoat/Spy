import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--accent)] text-white shadow-[0_10px_30px_rgba(225,6,0,0.35)] hover:bg-[var(--accent-soft)] active:translate-y-px",
  secondary:
    "border border-red-800/80 bg-black/70 text-red-50 hover:border-red-500 hover:bg-red-950/50 active:translate-y-px",
  danger: "bg-red-800 text-white hover:bg-red-700 active:translate-y-px",
  ghost: "bg-transparent text-zinc-200 hover:bg-white/5 active:translate-y-px",
};

export function Button({ className = "", variant = "primary", ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex min-h-12 cursor-pointer items-center justify-center rounded-2xl px-5 py-2.5 text-base font-bold tracking-wide transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

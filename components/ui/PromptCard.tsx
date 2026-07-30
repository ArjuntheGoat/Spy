import type { HTMLAttributes } from "react";

type PromptCardProps = HTMLAttributes<HTMLElement> & {
  eyebrow?: string;
};

export function PromptCard({ className = "", eyebrow, children, ...props }: PromptCardProps) {
  return (
    <div className="mx-auto w-full max-w-md">
      <section
        className={`surface grid min-h-[28rem] content-center gap-6 rounded-[2rem] px-6 py-10 text-center sm:min-h-[32rem] sm:px-8 sm:py-12 ${className}`}
        {...props}
      >
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        {children}
      </section>
    </div>
  );
}

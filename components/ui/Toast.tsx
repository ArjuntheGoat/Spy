"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type ToastItem = {
  id: string;
  message: string;
};

type ToastContextValue = {
  showError: (message: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_DURATION_MS = 4200;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showError = useCallback((message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToasts((current) => [...current.slice(-2), { id, message }]);
  }, []);

  const value = useMemo(() => ({ showError }), [showError]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2"
        aria-live="assertive"
      >
        {toasts.map((toast) => (
          <ToastCard key={toast.id} message={toast.message} onDone={() => dismiss(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastCard({ message, onDone }: { message: string; onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const hideTimer = window.setTimeout(() => setLeaving(true), TOAST_DURATION_MS);
    return () => window.clearTimeout(hideTimer);
  }, []);

  return (
    <div
      role="alert"
      className={`toast-card pointer-events-auto rounded-2xl border border-red-800/70 bg-red-950/95 px-4 py-3 text-sm font-bold text-red-100 shadow-[0_16px_40px_rgba(0,0,0,0.45)] backdrop-blur-sm ${
        leaving ? "is-leaving" : ""
      }`}
      onAnimationEnd={(event) => {
        if (event.animationName === "toast-exit") {
          onDone();
        }
      }}
    >
      {message}
    </div>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within ToastProvider.");
  }

  return context;
}

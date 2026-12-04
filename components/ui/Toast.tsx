"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

type ToastKind = "success" | "error" | "info";
type ToastItem = { id: number; message: string; kind: ToastKind };
type ToastFn = (message: string, kind?: ToastKind) => void;

const ToastContext = createContext<ToastFn | null>(null);
const FLASH_KEY = "offerazi:flash";

/** Queue a toast to show after the next page navigation (survives redirects). */
export function flashToast(message: string, kind: ToastKind = "success") {
  try {
    sessionStorage.setItem(FLASH_KEY, JSON.stringify({ message, kind }));
  } catch {
    /* storage blocked: skip the flash */
  }
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

// Solid card, coloured icon only: the message stays plain and readable in every look.
const STYLES: Record<ToastKind, { icon: string; tint: string }> = {
  success: { icon: "check_circle", tint: "text-action" },
  error: { icon: "error", tint: "text-danger" },
  info: { icon: "info", tint: "text-link" },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const pathname = usePathname();

  const dismiss = useCallback((id: number) => setItems((all) => all.filter((t) => t.id !== id)), []);

  const toast = useCallback<ToastFn>(
    (message, kind = "success") => {
      const id = nextId.current++;
      setItems((all) => [...all.slice(-2), { id, message, kind }]);
      window.setTimeout(() => dismiss(id), kind === "error" ? 7000 : 4500);
    },
    [dismiss],
  );

  // Show any toast queued before a redirect.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(FLASH_KEY);
      if (!raw) return;
      sessionStorage.removeItem(FLASH_KEY);
      const { message, kind } = JSON.parse(raw) as { message: string; kind: ToastKind };
      toast(message, kind);
    } catch {
      /* ignore */
    }
  }, [pathname, toast]);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-[100] flex flex-col items-center gap-2 px-4"
      >
        {items.map((t) => (
          <div
            key={t.id}
            role={t.kind === "error" ? "alert" : "status"}
            className="toast-rise pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-panel border border-line bg-card-3 px-4 py-3 font-sans text-sm text-fg shadow-[0_12px_32px_-12px_rgb(0_0_0/0.5)]"
          >
            <span className={cn("icon icon-fill mt-px icon-md", STYLES[t.kind].tint)} aria-hidden>
              {STYLES[t.kind].icon}
            </span>
            <p className="min-w-0 flex-1 pt-0.5 leading-snug">{t.message}</p>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="-m-1 grid size-8 shrink-0 place-items-center rounded-full text-muted transition-colors duration-fast hover:bg-card-2 hover:text-fg"
              aria-label="Dismiss message"
            >
              <span className="icon icon-md" aria-hidden>
                close
              </span>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

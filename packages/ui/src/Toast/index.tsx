'use client';

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

export type ToastTone = 'info' | 'success' | 'error';
/** One follow-up the message offers, such as Undo. Choosing it also dismisses the message. */
export interface ToastAction {
  label: string;
  onClick: () => void;
}
interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
  action?: ToastAction;
}

const ToastContext = createContext<((message: string, tone?: ToastTone, action?: ToastAction) => void) | null>(null);

/** Errors stay longer than confirmations, so there is time to read what went wrong. */
const TONE: Record<ToastTone, string> = { info: '', success: 'border-l-4 border-accent', error: 'border-l-4 border-danger-fg' };
const DURATION: Record<ToastTone, number> = { info: 4000, success: 4000, error: 8000 };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => setItems((all) => all.filter((t) => t.id !== id)), []);
  const toast = useCallback(
    (message: string, tone: ToastTone = 'info', action?: ToastAction) => {
      const id = nextId.current++;
      setItems((all) => [...all, { id, message, tone, action }]);
      setTimeout(() => dismiss(id), DURATION[tone]);
    },
    [dismiss],
  );
  const value = useMemo(() => toast, [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed inset-x-4 bottom-4 z-60 flex flex-col gap-2 sm:left-auto sm:w-95" role="region" aria-label="Notifications" aria-live="polite">
        {items.map((t) => (
          <div
            key={t.id}
            className={`flex items-start justify-between gap-3 rounded-lg bg-primary px-4 py-3 text-sm text-on-primary shadow-pop ${TONE[t.tone]}`}
            role={t.tone === 'error' ? 'alert' : 'status'}
          >
            <span>{t.message}</span>
            {t.action && (
              <button
                type="button"
                className="ml-auto flex-none cursor-pointer rounded-sm border-0 bg-transparent p-0 text-sm font-medium text-on-primary underline underline-offset-2"
                onClick={() => {
                  t.action?.onClick();
                  dismiss(t.id);
                }}
              >
                {t.action.label}
              </button>
            )}
            <button
              type="button"
              className="min-h-6 min-w-6 flex-none cursor-pointer rounded-sm border-0 bg-transparent p-0 text-lg leading-none text-on-primary/70 hover:text-on-primary"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const toast = useContext(ToastContext);
  if (!toast) throw new Error('useToast must be used inside a ToastProvider');
  return toast;
}

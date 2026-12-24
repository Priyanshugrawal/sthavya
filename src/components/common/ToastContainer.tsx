'use client';

import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useSthavya } from '@/lib/store';

export function ToastContainer() {
  const { toasts, dismissToast } = useSthavya();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 md:bottom-5 right-4 z-[9000] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const styles =
          toast.variant === 'success'
            ? 'border-emerald-200 bg-white text-slate-900'
            : toast.variant === 'warning'
              ? 'border-amber-200 bg-white text-slate-900'
              : toast.variant === 'error'
                ? 'border-red-200 bg-white text-slate-900'
                : 'border-indigo-200 bg-white text-slate-900';

        const icon =
          toast.variant === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          ) : toast.variant === 'warning' ? (
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
          ) : toast.variant === 'error' ? (
            <XCircle className="h-5 w-5 text-red-600 shrink-0" />
          ) : (
            <Info className="h-5 w-5 text-sthavya-blue shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-3.5 py-3 shadow-float animate-slide-up ${styles}`}
          >
            {icon}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-slate-600 leading-snug">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

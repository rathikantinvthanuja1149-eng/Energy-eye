import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { PageId, ToastNotification } from '../types';

interface ToastStackProps {
  toasts: ToastNotification[];
  onDismiss: (id: string) => void;
  onNavigate: (page: PageId) => void;
}

export const ToastStack: React.FC<ToastStackProps> = ({
  toasts,
  onDismiss,
  onNavigate,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'warning'
            ? AlertTriangle
            : toast.tone === 'success'
            ? CheckCircle2
            : Info;

        const iconColor =
          toast.tone === 'warning'
            ? 'text-amber-400'
            : toast.tone === 'success'
            ? 'text-emerald-400'
            : 'text-electric-400';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto rounded-xl bg-navy-900 border border-navy-700 text-white p-4 shadow-xl transition-all duration-200"
            role="status"
          >
            <div className="flex items-start gap-3">
              <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${iconColor}`} />
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-medium text-electric-400">
                  ENERGY EYE
                </div>
                <div className="font-display text-sm font-semibold text-white">
                  {toast.title}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {toast.message}
                </p>
                {toast.targetPage && (
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(toast.targetPage!);
                      onDismiss(toast.id);
                    }}
                    className="mt-2 text-xs font-semibold text-electric-400 hover:text-white transition-colors"
                  >
                    Inspect Wastage Details
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="rounded p-1 text-slate-400 hover:bg-navy-800 hover:text-white transition-colors shrink-0"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

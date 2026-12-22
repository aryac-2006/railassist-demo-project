import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useSocket } from '../../context/SocketContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useSocket();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
      {toasts.map((toast) => {
        const isWarn = toast.severity === 'warning' || toast.severity === 'critical';
        const isOk = toast.severity === 'success';
        return (
          <div
            key={toast.id}
            className={`animate-fade-in flex items-start gap-3 rounded-lg border bg-white p-3.5 shadow-elevated ${
              isWarn ? 'border-amber-300' : isOk ? 'border-emerald-300' : 'border-slate-200'
            }`}
          >
            {isWarn ? (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            ) : isOk ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            ) : (
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-rail-600" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-navy-900">{toast.title}</p>
              {toast.message && <p className="mt-0.5 text-xs text-slate-600">{toast.message}</p>}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

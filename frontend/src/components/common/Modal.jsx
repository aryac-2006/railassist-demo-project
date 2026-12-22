import React from 'react';
import { X } from 'lucide-react';

export function Modal({ open, title, onClose, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-navy-950/50 p-4 backdrop-blur-[1px]">
      <div className={`animate-fade-in w-full ${maxWidth} overflow-hidden rounded-xl border border-slate-200 bg-white shadow-elevated`}>
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <h3 className="text-base font-bold text-navy-900">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-navy-800"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[80vh] overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

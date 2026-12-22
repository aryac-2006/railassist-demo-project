import React from 'react';

const STYLES = {
  navy: 'bg-navy-900 text-white border-navy-800',
  blue: 'bg-rail-50 text-rail-700 border-rail-200',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function Badge({ variant = 'slate', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold ${
        STYLES[variant] || STYLES.slate
      } ${className}`}
    >
      {children}
    </span>
  );
}

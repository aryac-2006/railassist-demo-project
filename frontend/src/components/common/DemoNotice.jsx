import React from 'react';
import { Info } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export function DemoNotice({ message, className = '' }) {
  const { t } = useLanguage();
  return (
    <div
      className={`flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 text-xs text-amber-900 ${className}`}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
      <p className="leading-relaxed">{message || t.common.demoNotice}</p>
    </div>
  );
}

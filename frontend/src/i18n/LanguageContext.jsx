import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { translations } from './translations';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('railassist_lang') || 'en');

  useEffect(() => {
    localStorage.setItem('railassist_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(() => {
    const t = translations[lang] || translations.en;
    const localize = (item, field = 'label') => {
      if (!item) return '';
      if (lang === 'hi' && item[`${field}Hi`]) return item[`${field}Hi`];
      if (lang === 'mr' && item[`${field}Mr`]) return item[`${field}Mr`];
      return item[field] || item.name || item.label || '';
    };
    return { lang, setLang, t, localize };
  }, [lang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}

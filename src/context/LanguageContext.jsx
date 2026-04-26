import { createContext, useContext, useMemo, useState } from 'react';

const LANGUAGE_KEY = 'ciq_lang';
const DEFAULT_LANG = 'en';

const TRANSLATIONS = {
  en: {
    language: 'Language',
    english: 'English',
    hindi: 'Hindi',
    marathi: 'Marathi'
  },
  hi: {
    language: 'Language',
    english: 'English',
    hindi: 'Hindi',
    marathi: 'Marathi'
  },
  mr: {
    language: 'Language',
    english: 'English',
    hindi: 'Hindi',
    marathi: 'Marathi'
  }
};

const LanguageContext = createContext(null);

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => localStorage.getItem(LANGUAGE_KEY) || DEFAULT_LANG);

  const setLanguage = (next) => {
    const safe = ['en', 'hi', 'mr'].includes(next) ? next : DEFAULT_LANG;
    setLanguageState(safe);
    localStorage.setItem(LANGUAGE_KEY, safe);
  };

  const t = (key) => TRANSLATIONS[language]?.[key] || TRANSLATIONS.en[key] || key;

  const value = useMemo(() => ({ language, setLanguage, t }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

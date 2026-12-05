import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { LanguageContext, type SupportedLanguage } from './useLanguage';

const STORAGE_KEY = 'carenest-language';

function readInitialLanguage(): SupportedLanguage {
  if (typeof window === 'undefined') {
    return 'en';
  }
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

export interface LanguageProviderProps {
  readonly children: ReactNode;
}

/**
 * Manages English ('en') and Hindi ('hi') interface language state and syncs document lang attribute.
 */
export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguageState] = useState<SupportedLanguage>(readInitialLanguage);

  const setLanguage = useCallback((nextLanguage: SupportedLanguage) => {
    setLanguageState(nextLanguage);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLanguage);
    } catch {
      // Ignore storage quota or privacy-mode restrictions gracefully.
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === 'en' ? 'hi' : 'en');
  }, [language, setLanguage]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    function handleStorage(event: StorageEvent): void {
      if (event.key === STORAGE_KEY) {
        setLanguageState(event.newValue === 'hi' ? 'hi' : 'en');
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const value = useMemo(
    () => ({ language, setLanguage, toggleLanguage }),
    [language, setLanguage, toggleLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}


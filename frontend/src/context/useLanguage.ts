import { createContext, useContext } from 'react';

export type SupportedLanguage = 'en' | 'hi';

export interface LanguageContextValue {
  readonly language: SupportedLanguage;
  readonly setLanguage: (language: SupportedLanguage) => void;
  readonly toggleLanguage: () => void;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * Reads and updates the active Swasth Bharat Yojna interface language ('en' | 'hi').
 */
export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider.');
  }
  return context;
}


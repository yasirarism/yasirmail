'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type Locale } from '@/lib/i18n';

// Key lama 'vaultmail_locale' terisi otomatis tanpa pilihan pengunjung, jadi tidak dibaca lagi
const STORAGE_KEY = 'vaultmail_locale_choice';
const LOCALE_EVENT = 'vaultmail-locale-change';

const isLocale = (value: string | null): value is Locale =>
  SUPPORTED_LOCALES.includes(value as Locale);

const detectBrowserLocale = (): Locale => {
  for (const language of navigator.languages) {
    const code = language.toLowerCase().split('-')[0];
    const locale = code === 'in' ? 'id' : code;
    if (isLocale(locale)) return locale;
  }
  return DEFAULT_LOCALE;
};

const readLocale = (): Locale => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isLocale(stored)) return stored;
  } catch {
    // Ignore unavailable storage, e.g. privacy mode.
  }
  return detectBrowserLocale();
};

const EVENTS = ['storage', 'languagechange', LOCALE_EVENT];

const subscribe = (onChange: () => void) => {
  EVENTS.forEach((event) => window.addEventListener(event, onChange));
  return () => EVENTS.forEach((event) => window.removeEventListener(event, onChange));
};

export const useLocale = () => {
  const locale = useSyncExternalStore(subscribe, readLocale, () => DEFAULT_LOCALE);

  const setLocale = useCallback((next: Locale) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore unavailable storage, e.g. privacy mode.
    }
    window.dispatchEvent(new Event(LOCALE_EVENT));
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return { locale, setLocale };
};

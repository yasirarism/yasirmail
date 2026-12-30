'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { getBrandingSettings } from '@/app/actions/email';
import { SiteHeader } from '@/components/site-header';
import { Starfield } from '@/components/starfield';
import { DEFAULT_APP_NAME } from '@/lib/branding';
import { getTranslations, type Locale, type Translations } from '@/lib/i18n';
import { useLocale } from '@/lib/use-locale';

type AppChromeValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translations;
  resolvedAppName: string;
};

const AppChromeContext = createContext<AppChromeValue | null>(null);

export function useAppChrome() {
  const value = useContext(AppChromeContext);
  if (!value) {
    throw new Error('useAppChrome must be used within SiteShell');
  }
  return value;
}

/** Dipasang di root layout supaya navbar tidak dibuat ulang saat pindah halaman. */
export function SiteShell({ children }: { children: ReactNode }) {
  const { locale, setLocale } = useLocale();
  const [customAppName, setCustomAppName] = useState<string | null>(null);

  useEffect(() => {
    const loadBranding = async () => {
      try {
        const data = await getBrandingSettings();
        setCustomAppName((data as { appName?: string })?.appName?.trim() || DEFAULT_APP_NAME);
      } catch (error) {
        console.error(error);
      }
    };

    loadBranding();
  }, []);

  const t = useMemo(() => getTranslations(locale), [locale]);
  const resolvedAppName = customAppName || t.appName;
  const value = useMemo(
    () => ({ locale, setLocale, t, resolvedAppName }),
    [locale, setLocale, t, resolvedAppName]
  );

  return (
    <AppChromeContext.Provider value={value}>
      <div className="site-shell">
        <Starfield density={0.5} />
        <SiteHeader appName={resolvedAppName} locale={locale} setLocale={setLocale} t={t} />
        {children}
      </div>
    </AppChromeContext.Provider>
  );
}

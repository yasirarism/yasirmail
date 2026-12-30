'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { SiteHeader } from '@/components/site-header';
import { Starfield } from '@/components/starfield';
import { cn } from '@/lib/utils';
import {
  getTranslations,
  type Locale,
  type Translations,
} from '@/lib/i18n';
import { useLocale } from '@/lib/use-locale';
import { DEFAULT_APP_NAME } from '@/lib/branding';
import { getBrandingSettings } from '@/app/actions/email';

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
    throw new Error('useAppChrome must be used within AppShell');
  }
  return value;
}

type AppShellProps = {
  children: ReactNode;
  contentClassName?: string;
};

export function AppShell({ children, contentClassName = 'max-w-5xl' }: AppShellProps) {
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
      <main
        className="has-bottom-nav min-h-screen relative flex flex-col"
        style={{ background: 'transparent', color: 'var(--text-primary)', isolation: 'isolate' }}
      >
        {/* Space background: twinkling stars + shooting stars (theme-aware) */}
        <Starfield density={0.35} />
        <SiteHeader appName={resolvedAppName} locale={locale} setLocale={setLocale} t={t} />

        <section className={cn(contentClassName, 'mx-auto px-4 py-10 w-full')}>
          {children}
        </section>
      </main>
    </AppChromeContext.Provider>
  );
}

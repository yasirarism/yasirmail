'use client';

import { useState } from 'react';
import Link, { useLinkStatus } from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Code2, Github, Mail, Menu, Moon, Shield, Sparkles, Sun, Wrench } from 'lucide-react';

import { ThemePicker } from '@/components/theme-picker';
import { useVisualTheme } from '@/components/theme-provider';
import type { Locale, Translations } from '@/lib/i18n';
import { VISUAL_THEMES } from '@/lib/theme';

const TOOL_PATHS = [
  '/tools',
  '/2fa-gen',
  '/gmail-dot',
  '/refund-calculator',
  '/token-generator',
  '/day-counter',
  '/url-codec',
  '/email-breach',
];

const LOCALES: Locale[] = ['en', 'id'];

const getActiveHref = (pathname: string) => {
  if (TOOL_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))) return '/tools';
  if (pathname.startsWith('/api-access')) return '/api-access';
  if (pathname.startsWith('/admin')) return '/admin';
  return '/';
};

/** Menandai menu yang sedang dimuat supaya ketukan langsung terasa. */
function NavPending() {
  const { pending } = useLinkStatus();
  return <span className="nav-pending" data-pending={pending} aria-hidden="true" />;
}

type SiteHeaderProps = {
  appName: string;
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translations;
};

export function SiteHeader({ appName, locale, setLocale, t }: SiteHeaderProps) {
  const [showMenu, setShowMenu] = useState(false);
  const { theme, setTheme } = useVisualTheme();
  const activeHref = getActiveHref(usePathname() ?? '/');

  const cycleTheme = () => {
    const idx = VISUAL_THEMES.indexOf(theme);
    setTheme(VISUAL_THEMES[(idx + 1) % VISUAL_THEMES.length]);
  };

  const navLinks = [
    { href: '/', label: t.inboxLabel, icon: Mail },
    { href: '/tools', label: t.menuTools, icon: Wrench },
    { href: '/api-access', label: 'API', icon: Code2 },
    { href: '/admin', label: 'Admin', icon: Shield },
  ].map(({ href, label, icon: Icon }) => (
    <Link key={href} href={href} aria-current={activeHref === href ? 'page' : undefined}>
      <Icon className="h-4 w-4" aria-hidden="true" />
      {label}
      <NavPending />
    </Link>
  ));

  return (
    <>
      <header className="site-header sticky top-0 z-50" style={{ background: 'var(--brutal-accent)' }}>
        <div className="max-w-6xl mx-auto px-4 h-[62px] flex items-center justify-between gap-3">
          <Link href="/" className="flex min-w-0 items-center gap-2.5 no-underline" style={{ color: 'var(--nav-fg)' }}>
            <div className="shrink-0" style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Mail className="h-5 w-5" style={{ color: 'var(--brutal-accent)' }} />
            </div>
            <span className="site-title truncate">{appName}</span>
          </Link>

          <nav className="top-nav" aria-label="Menu">{navLinks}</nav>

          <div className="flex shrink-0 items-center gap-2">
            <div className="language-toggle header-language" style={{ border: '2px solid var(--ink)', borderRadius: 8, overflow: 'hidden', boxShadow: 'var(--brutal-shadow-sm)', background: 'var(--surface)' }}>
              {LOCALES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  data-active={locale === code}
                  aria-pressed={locale === code}
                  style={{
                    padding: '5px 11px',
                    border: 'none',
                    background: locale === code ? 'var(--text-primary)' : 'transparent',
                    color: locale === code ? 'var(--brutal-bg)' : 'var(--text-primary)',
                    fontWeight: 800,
                    fontSize: '0.72rem',
                    letterSpacing: '0.06em',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-mono)',
                    transition: 'background 0.15s',
                  }}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>

            <button type="button" className="header-icon-btn" onClick={cycleTheme} title={t.themeLabel} aria-label={t.themeLabel}>
              {theme === 'brutal' ? (
                <Sun className="h-4 w-4" />
              ) : theme === 'candy' ? (
                <Sparkles className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <div className="relative">
              <button type="button" className="header-icon-btn" onClick={() => setShowMenu((prev) => !prev)} aria-label="Menu" aria-expanded={showMenu}>
                <Menu className="h-4 w-4" />
              </button>

              <AnimatePresence>
                {showMenu && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                    <motion.div
                      className="brutal-menu-dropdown"
                      initial={{ opacity: 0, y: -4, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.97 }}
                      transition={{ duration: 0.08, ease: 'easeOut' }}
                      style={{ position: 'absolute', right: 0, zIndex: 50, marginTop: 8, width: 260, borderRadius: 14, overflow: 'hidden' }}
                    >
                      <div className="p-2 space-y-1">
                        <div className="menu-language">
                          {LOCALES.map((code) => (
                            <button key={code} type="button" onClick={() => setLocale(code)} aria-pressed={locale === code}>
                              <span style={{ color: 'var(--text-primary)' }}>{code === 'en' ? 'English' : 'Indonesia'}</span>
                            </button>
                          ))}
                        </div>
                        <ThemePicker t={t} compact />
                        <a
                          className="menu-link"
                          href="https://github.com/yasirarism"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setShowMenu(false)}
                        >
                          <Github className="h-4 w-4" />
                          GitHub
                        </a>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      {/* Di luar <header>: backdrop-filter pada header mengikat elemen fixed di dalamnya. */}
      <nav className="bottom-nav" aria-label="Menu">{navLinks}</nav>
    </>
  );
}

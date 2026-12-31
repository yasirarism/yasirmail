'use client';

import { InboxInterface } from "@/components/inbox-interface";
import { Starfield } from "@/components/starfield";
import { Menu, Zap, Shield, ShieldCheck, Lock, Code2, Mail, Sun, Moon, Sparkles, Github, Wrench, Send, Check, ArrowRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { getRetentionOptions, getTranslations } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { DEFAULT_APP_NAME } from "@/lib/branding";
import { useVisualTheme } from "@/components/theme-provider";
import { VISUAL_THEMES, type VisualTheme } from "@/lib/theme";
import { ThemePicker } from "@/components/theme-picker";
import Link from "next/link";
import { getRetentionSettings, getBrandingSettings } from '@/app/actions/email';

interface HomePageProps {
  initialAddress?: string;
}

export function HomePage({ initialAddress }: HomePageProps) {
  const { locale, setLocale } = useLocale();
  const [showMenu, setShowMenu] = useState(false);
  const [retentionSeconds, setRetentionSeconds] = useState(86400);
  const [customAppName, setCustomAppName] = useState<string | null>(null);
  const [heroTitle, setHeroTitle] = useState('');
  const [heroDescription, setHeroDescription] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const { theme, setTheme } = useVisualTheme();

  const t = useMemo(() => getTranslations(locale), [locale]);
  const retentionOptions = useMemo(() => getRetentionOptions(locale), [locale]);
  const resolvedAppName = customAppName || t.appName;
  const retentionLabel =
    retentionOptions.find((option) => option.value === retentionSeconds)
      ?.label || retentionOptions[2]?.label || "24 Hours";

  useEffect(() => {
    const loadRetention = async () => {
      try {
        const data = await getRetentionSettings();
        if (data?.seconds) {
          setRetentionSeconds(data.seconds);
        }
      } catch (error) {
        console.error(error);
      }
    };
    loadRetention();
  }, []);

  useEffect(() => {
    const loadBranding = async () => {
      try {
        const data = await getBrandingSettings();
        const value = (data as { appName?: string })?.appName?.trim();
        setCustomAppName(value || DEFAULT_APP_NAME);
        if ((data as { headerTitle?: string })?.headerTitle?.trim()) setHeroTitle((data as { headerTitle: string }).headerTitle.trim());
        if ((data as { headerDescription?: string })?.headerDescription?.trim()) setHeroDescription((data as { headerDescription: string }).headerDescription.trim());
        if (typeof (data as { announcement?: string })?.announcement === 'string') setAnnouncement((data as { announcement: string }).announcement.trim());
      } catch (error) {
        console.error(error);
      }
    };
    loadBranding();
  }, []);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return t.greetingMorning;
    if (hour >= 12 && hour < 15) return t.greetingAfternoon;
    if (hour >= 15 && hour < 19) return t.greetingEvening;
    return t.greetingNight;
  }, [t]);

  const hasShownGreeting = useRef(false);

  useEffect(() => {
    if (hasShownGreeting.current) return;
    const timer = setTimeout(() => {
      toast.info(greeting);
      hasShownGreeting.current = true;
    }, 300);
    return () => clearTimeout(timer);
  }, [greeting]);

  const cycleTheme = () => {
    const idx = VISUAL_THEMES.indexOf(theme);
    const next = VISUAL_THEMES[(idx + 1) % VISUAL_THEMES.length];
    setTheme(next);
  };

  // Split hero title for two-tone: last word in accent
  const heroTitleParts = useMemo(() => {
    const words = heroTitle.trim().split(' ');
    if (words.length <= 1) return { first: '', last: heroTitle };
    const last = words.pop()!;
    return { first: words.join(' '), last };
  }, [heroTitle]);

  // Tick text — uses announcement if set, else description
  // Panel admin menyimpan teks bawaan Inggris; anggap sebagai belum diubah supaya ikut bahasa
  const isCustomDescription = heroDescription && heroDescription !== getTranslations('en').heroSubtitle && heroDescription !== getTranslations('id').heroSubtitle;
  const description = isCustomDescription ? heroDescription : t.heroSubtitle;
  const tickerText = announcement || description;

  return (
    <main className="min-h-screen relative flex flex-col" style={{ background: 'transparent', color: 'var(--text-primary)', isolation: 'isolate' }}>
      {/* Space background: twinkling stars + shooting stars (theme-aware) */}
      <Starfield density={0.7} />
      {/* ========== NAVBAR ========== */}
      <header className="sticky top-0 z-50 ym-header">
        <div className="max-w-7xl mx-auto px-4 h-[72px] flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 no-underline" style={{ color: 'var(--brutal-on-accent)' }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: 'linear-gradient(135deg, rgba(56,189,248,0.85) 0%, rgba(129,140,248,0.75) 55%, rgba(167,139,250,0.85) 100%)', backdropFilter: 'blur(10px) saturate(160%)', WebkitBackdropFilter: 'blur(10px) saturate(160%)', border: '1px solid rgba(255,255,255,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, boxShadow: '0 0 18px rgba(56, 189, 248, 0.75), 0 0 34px rgba(167, 139, 250, 0.45), inset 0 1px 0 rgba(255,255,255,0.65), inset 0 -8px 14px rgba(255,255,255,0.18)' }}>
              <Mail className="h-5 w-5" style={{ color: '#ffffff', filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.9))' }} />
            </div>
            <span style={{ fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--text-primary)' }}>
              {resolvedAppName.endsWith('Mail') ? <>{resolvedAppName.slice(0, -4)}<span className="ym-gradient-text">Mail</span></> : resolvedAppName}
              <span className="ym-gradient-text">.</span>
            </span>
            <span className="ym-pill hidden lg:inline-flex" style={{ marginLeft: 10 }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 8px #22c55e' }} />
              {t.freeBadge}
            </span>
          </Link>

          <nav className="hidden xl:flex items-center gap-8" style={{ fontSize: '0.95rem', fontWeight: 600 }}>
            <a href="#top" className="ym-nav-link ym-nav-active">{t.navHome}</a>
            <a href="#cara-pakai-section" className="ym-nav-link">{t.navHow}</a>
            <a href="#fitur" className="ym-nav-link">{t.navFeatures}</a>
            <a href="#cara-pakai-section" className="ym-nav-link">{t.navFaq}</a>
            <a href="mailto:mail@ysweb.eu.org" className="ym-nav-link">{t.navContact}</a>
          </nav>

          <div className="flex items-center gap-2">
            {/* Language Toggle */}
            <div className="language-toggle ym-lang-toggle" style={{ display: 'flex', borderRadius: 999, overflow: 'hidden' }}>
              <button
                type="button"
                onClick={() => setLocale('en')}
                data-active={locale === 'en'}
                style={{
                  padding: '5px 11px',
                  border: 'none',
                  borderRight: '1px solid var(--brutal-divider)',
                  background: locale === 'en' ? 'linear-gradient(90deg,#2563eb,#9333ea)' : 'transparent',
                  color: locale === 'en' ? '#fff' : 'var(--text-muted)',
                  fontWeight: 800,
                  fontSize: '0.72rem',
                  letterSpacing: '0.06em',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-mono)',
                  transition: 'background 0.15s',
                }}
              >EN</button>
              <button
                type="button"
                onClick={() => setLocale('id')}
                data-active={locale === 'id'}
                style={{
                  padding: '5px 11px',
                  border: 'none',
                  background: locale === 'id' ? 'linear-gradient(90deg,#2563eb,#9333ea)' : 'transparent',
                  color: locale === 'id' ? '#fff' : 'var(--text-muted)',
                  fontWeight: 800,
                  fontSize: '0.72rem',
                  letterSpacing: '0.06em',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-mono)',
                  transition: 'background 0.15s',
                }}
              >ID</button>
            </div>

            {/* Theme Cycle Button */}
            <button
              onClick={cycleTheme}
              title={t.themeLabel}
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                border: '1px solid var(--brutal-divider)',
                background: 'var(--surface)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-primary)',
                transition: 'transform 0.12s, box-shadow 0.12s',
              }}
            >
              {theme === 'brutal' ? (
                <Sun className="h-4 w-4" />
              ) : theme === 'candy' ? (
                <Sparkles className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <a href="#buat-email" className="ym-btn-gradient hidden md:inline-flex" style={{ padding: '11px 20px', fontSize: '0.92rem' }}>
              {t.createEmail}
              <ArrowRight className="h-4 w-4" />
            </a>

            {/* Hamburger menu */}
            <div className="relative">
              <button
                onClick={() => setShowMenu((prev) => !prev)}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  border: '1px solid var(--brutal-divider)',
                  background: 'var(--surface)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-primary)',
                  boxShadow: 'var(--brutal-shadow-sm)',
                  transition: 'transform 0.12s, box-shadow 0.12s',
                }}
              >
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
                      style={{
                        position: 'absolute',
                        right: 0,
                        zIndex: 50,
                        marginTop: 8,
                        width: 260,
                        borderRadius: 14,
                        border: '2px solid var(--ink)',
                        background: 'var(--surface)',
                        boxShadow: 'var(--brutal-shadow-lg)',
                        overflow: 'hidden',
                      }}
                    >
                      <div className="p-2 space-y-1">
                        <div style={{ padding: '8px 12px 4px', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--text-muted)' }}>
                          Menu
                        </div>
                        <ThemePicker t={t} compact />
                        <a
                          href="/api-access"
                          onClick={() => setShowMenu(false)}
                          style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 12px', borderRadius: 8, fontSize: '0.85rem', color: 'var(--text-primary)', textDecoration: 'none', transition: 'background 0.15s' }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0,0,0,0.05)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                        >
                          <Code2 className="h-4 w-4" />
                          API Doc
                        </a>
                        <a
                          href="/tools"
                          onClick={() => setShowMenu(false)}
                          style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 12px', borderRadius: 8, fontSize: '0.85rem', color: 'var(--text-primary)', textDecoration: 'none', transition: 'background 0.15s' }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0,0,0,0.05)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                        >
                          <Wrench className="h-4 w-4" />
                          Tools
                        </a>
                        <a
                          href="/admin"
                          onClick={() => setShowMenu(false)}
                          style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 12px', borderRadius: 8, fontSize: '0.85rem', color: 'var(--text-primary)', textDecoration: 'none', transition: 'background 0.15s' }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0,0,0,0.05)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                        >
                          <Shield className="h-4 w-4" />
                          Admin
                        </a>
                        <a
                          href="https://github.com/yasirarism"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setShowMenu(false)}
                          style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 12px', borderRadius: 8, fontSize: '0.85rem', color: 'var(--text-primary)', textDecoration: 'none', transition: 'background 0.15s' }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0,0,0,0.05)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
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

      {/* ========== TICKER MARQUEE (announcement only) ========== */}
      {announcement ? (
      <div className="ym-ticker" style={{ overflow: 'hidden', height: 30, display: 'flex', alignItems: 'center', position: 'sticky', top: 72, zIndex: 49 }}>
        <div className="brutal-marquee-track">
          {[1, 2, 3, 4].map((i) => (
            <span key={i} style={{ fontSize: '0.73rem', fontWeight: 600, color: 'var(--text-primary)', padding: '0 60px', letterSpacing: '0.01em', fontFamily: 'var(--font-mono)' }}>
              {tickerText}
            </span>
          ))}
        </div>
      </div>
      ) : null}

      {/* ========== HERO + EMAIL CARD ========== */}
      <section id="top" style={{ paddingTop: 64, paddingBottom: 8, textAlign: 'center', position: 'relative' }}>
        <div className="hero-grid" />
        <div className="max-w-6xl mx-auto px-4" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', marginBottom: 18, borderRadius: 999, border: '1px solid rgba(186, 230, 253, 0.65)', background: 'linear-gradient(135deg, rgba(56,189,248,0.22), rgba(167,139,250,0.22))', backdropFilter: 'blur(12px) saturate(160%)', WebkitBackdropFilter: 'blur(12px) saturate(160%)', boxShadow: '0 0 16px rgba(56,189,248,0.45), inset 0 1px 0 rgba(255,255,255,0.45)', color: 'var(--text-primary)', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.02em' }}>
            <Sparkles className="h-3.5 w-3.5" style={{ color: '#38bdf8' }} />
            {t.heroPill} • {retentionLabel}
          </div>
          <h1 style={{ fontSize: 'clamp(2.9rem, 7.5vw, 5.6rem)', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.045em', lineHeight: 1.04, marginBottom: 22 }}>
            {heroTitle ? (
              <>
                {heroTitleParts.first && <span>{heroTitleParts.first} </span>}
                <span className="ym-gradient-text">{heroTitleParts.last}</span>
              </>
            ) : (
              <>
                {t.heroLine1}
                <br />
                <span className="ym-gradient-text">{t.heroLine2}</span>
              </>
            )}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.08rem', marginBottom: 22, maxWidth: 720, marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.65 }}>
            {description}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px 18px', marginBottom: 44, color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: 600 }}>
            {[t.heroCheck1, t.heroCheck2, t.heroCheck3].map((label, i) => (
              <span key={label} style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                {i > 0 && <span style={{ opacity: 0.5, marginRight: 11 }}>•</span>}
                <Check className="h-4 w-4" style={{ color: '#38bdf8' }} />
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ========== INBOX INTERFACE ========== */}
      <InboxInterface
        initialAddress={initialAddress}
        locale={locale}
        retentionLabel={retentionLabel}
      />

      {/* ========== FEATURES ========== */}
      <section id="fitur" className="max-w-6xl mx-auto px-4 features-section" style={{ paddingTop: 28, paddingBottom: 56, width: '100%' }}>
        <div className="grid md:grid-cols-3 gap-6">
          <Feature
            icon={<Zap className="h-6 w-6" />}
            title={t.featureInstantTitle}
            desc={t.featureInstantDesc}
          />
          <Feature
            icon={<ShieldCheck className="h-6 w-6" />}
            title={t.featureAntiSpamTitle}
            desc={t.featureAntiSpamDesc}
          />
          <Feature
            icon={<Lock className="h-6 w-6" />}
            title={t.featurePrivateTitle}
            desc={t.featurePrivateDesc}
          />
        </div>
      </section>

      {/* ========== HOW TO USE (ruangmail cara-pakai style) ========== */}
      <section id="cara-pakai-section" style={{ background: 'transparent', padding: '20px 0 48px' }}>
        <div className="max-w-6xl mx-auto px-4">
          <div
            className="ym-howto"
            style={{
              background: 'var(--brutal-howto-bg)',
              border: '1px solid var(--brutal-divider)',
              borderRadius: 24,
              padding: '40px 32px',
              maxWidth: 900,
              margin: '0 auto',
              overflow: 'hidden',
              position: 'relative',
              transform: 'translateZ(0)',
            }}
          >
            <h2 style={{ fontSize: 'clamp(1.6rem, 4vw, 2.5rem)', fontWeight: 800, color: 'var(--text-primary)', textAlign: 'center', marginBottom: 8, letterSpacing: '-0.03em' }}>
              {t.howToTitle}
            </h2>
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 32, fontWeight: 500 }}>
              {t.howToSubtitle}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
              <HowToStep num="01" title={t.howToStep1Title} desc={t.howToStep1Desc} bg="#faae2a" />
              <HowToStep num="02" title={t.howToStep2Title} desc={t.howToStep2Desc} bg="#8bd3dd" />
              <HowToStep num="03" title={t.howToStep3Title} desc={t.howToStep3Desc} bg="#c2ace6" />
            </div>
          </div>
        </div>
      </section>

      {/* ========== FOOTER (ruangmail slim sticky bar) ========== */}
      <footer
      className="site-footer"
      style={{
        position: 'sticky',
        bottom: 0,
        zIndex: 100,
        padding: '12px 24px',
        fontSize: '0.78rem',
        color: 'var(--text-muted)',
        borderTop: '1px solid var(--brutal-divider)',
        background: 'transparent',
        isolation: 'isolate',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        flexWrap: 'wrap',
      }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', color: 'var(--text-muted)', fontWeight: 600 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)', fontWeight: 800, fontSize: '0.95rem' }}>
            <span className="ym-icon-badge" style={{ width: 28, height: 28, borderRadius: 8 }}>
              <Mail className="h-4 w-4" />
            </span>
            {resolvedAppName}
          </span>
          <span>© 2026 {resolvedAppName} • yasir.eu.org</span>
          <span style={{ opacity: 0.5 }}>|</span>
          <span>modified by Yasir</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <a href="https://github.com/yasirarism" target="_blank" rel="noopener noreferrer" title="GitHub" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'inline-flex' }} onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; }} onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}>
            <Github className="h-4 w-4" />
          </a>
          <a href="https://t.me/yasirarism" target="_blank" rel="noopener noreferrer" title="Telegram" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'inline-flex' }} onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; }} onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}>
            <Send className="h-4 w-4" />
          </a>
          <a href="mailto:mail@ysweb.eu.org" title="Email" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'inline-flex' }} onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; }} onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}>
            <Mail className="h-4 w-4" />
          </a>
          <a href="/api-access" title="API Doc" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'inline-flex' }} onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; }} onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}>
            <Code2 className="h-4 w-4" />
          </a>
        </div>
      </footer>
    </main>
  );
}

function Feature({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="brutal-card-lg feature-card" style={{ padding: '26px 24px', textAlign: 'left', display: 'flex', gap: 18, alignItems: 'flex-start' }}>
      <div className="feature-icon-badge ym-icon-badge" style={{ flexShrink: 0, width: 58, height: 58, padding: 0, borderRadius: 16, background: 'linear-gradient(135deg, rgba(56,189,248,0.30), rgba(129,140,248,0.22), rgba(167,139,250,0.30))', backdropFilter: 'blur(12px) saturate(170%)', WebkitBackdropFilter: 'blur(12px) saturate(170%)', border: '1px solid rgba(186, 230, 253, 0.65)', display: 'inline-flex', color: '#7dd3fc', boxShadow: '0 0 18px rgba(56, 189, 248, 0.55), 0 0 36px rgba(167, 139, 250, 0.35), inset 0 1px 0 rgba(255,255,255,0.55), inset 0 -10px 16px rgba(255,255,255,0.12)', filter: 'drop-shadow(0 0 6px rgba(125, 211, 252, 0.65))' }}>
        {icon}
      </div>
      <div>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 7, color: 'var(--text-primary)' }}>{title}</h3>
        <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, fontSize: '0.9rem' }}>{desc}</p>
      </div>
    </div>
  );
}

function HowToStep({ num, title, desc, bg }: { num: string; title: string; desc: string; bg: string }) {
  return (
    <div className="howto-step-card" style={{ background: bg, borderRadius: 12, padding: 24, border: '2px solid var(--ink)', boxShadow: '3px 3px 0 var(--ink)', color: '#1a1a1a' }}>
      <div data-step-num style={{ fontSize: '1.8rem', fontWeight: 800, color: '#1a1a1a', marginBottom: 10, lineHeight: 1, fontFamily: 'var(--font-mono)' }}>
        {num}
      </div>
      <p style={{ fontWeight: 700, color: '#1a1a1a', marginBottom: 6, fontSize: '0.95rem' }}>{title}</p>
      <p style={{ fontSize: '0.82rem', color: '#1a1a1a', lineHeight: 1.5, opacity: 0.7 }}>{desc}</p>
    </div>
  );
}
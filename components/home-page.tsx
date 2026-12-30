'use client';

import { InboxInterface } from "@/components/inbox-interface";
import { Starfield } from "@/components/starfield";
import { Zap, Shield, Globe, Code2, Mail, Github, Send } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { getRetentionOptions, getTranslations } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { DEFAULT_APP_NAME } from "@/lib/branding";
import { SiteHeader } from "@/components/site-header";
import Link from "next/link";
import { getRetentionSettings, getBrandingSettings } from '@/app/actions/email';

interface HomePageProps {
  initialAddress?: string;
}

export function HomePage({ initialAddress }: HomePageProps) {
  const { locale, setLocale } = useLocale();
  const [retentionSeconds, setRetentionSeconds] = useState(86400);
  const [customAppName, setCustomAppName] = useState<string | null>(null);
  const [heroTitle, setHeroTitle] = useState('Temp Mail');
  const [heroDescription, setHeroDescription] = useState('');
  const [announcement, setAnnouncement] = useState('');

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

  // Split hero title for two-tone: last word in accent
  const heroTitleParts = useMemo(() => {
    const words = heroTitle.trim().split(' ');
    if (words.length <= 1) return { first: '', last: heroTitle };
    const last = words.pop()!;
    return { first: words.join(' '), last };
  }, [heroTitle]);

  // Tick text — uses announcement if set, else description
  // Panel admin menyimpan teks bawaan Inggris; anggap sebagai belum diubah supaya ikut bahasa
  const isCustomDescription = heroDescription && heroDescription !== getTranslations('en').heroSubtitle;
  const description = isCustomDescription ? heroDescription : t.heroSubtitle;
  const tickerText = announcement || description;

  return (
    <main className="has-bottom-nav min-h-screen relative flex flex-col" style={{ background: 'transparent', color: 'var(--text-primary)', isolation: 'isolate' }}>
      {/* Space background: twinkling stars + shooting stars (theme-aware) */}
      <Starfield density={0.7} />
      <SiteHeader appName={resolvedAppName} locale={locale} setLocale={setLocale} t={t} />

      {/* ========== TICKER MARQUEE ========== */}
      <div className="site-ticker" style={{ background: 'var(--brutal-accent-2)', borderBottom: '2px solid var(--ink)', overflow: 'hidden', height: 28, display: 'flex', alignItems: 'center', position: 'sticky', top: 62, zIndex: 49 }}>
        <div className="brutal-marquee-track">
          {[1, 2, 3, 4].map((i) => (
            <span key={i} style={{ fontSize: '0.73rem', fontWeight: 600, color: 'var(--brutal-on-accent)', padding: '0 60px', letterSpacing: '0.01em', fontFamily: 'var(--font-mono)' }}>
              {tickerText}
            </span>
          ))}
        </div>
      </div>

      {/* ========== HERO + EMAIL CARD ========== */}
      <section style={{ paddingTop: 36, paddingBottom: 0, textAlign: 'center', position: 'relative' }}>
        <div className="hero-grid" />
        <div className="max-w-6xl mx-auto px-4" style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{ fontSize: 'clamp(2.2rem, 5.5vw, 3.8rem)', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.04em', lineHeight: 1.1, marginBottom: 8 }}>
            {heroTitleParts.first && <span style={{ color: 'inherit' }}>{heroTitleParts.first} </span>}
            <span style={{ color: 'var(--brutal-accent)' }}>{heroTitleParts.last}</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem', marginBottom: 24, maxWidth: 560, marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.5 }}>
            {description}
          </p>
        </div>
      </section>

      {/* ========== INBOX INTERFACE ========== */}
      <InboxInterface
        initialAddress={initialAddress}
        locale={locale}
        retentionLabel={retentionLabel}
      />

      {/* ========== FEATURES ========== */}
      <section className="max-w-6xl mx-auto px-4 py-20 features-section">
        <div className="grid md:grid-cols-3 gap-6">
          <Feature
            icon={<Zap className="h-6 w-6" />}
            title={t.featureInstantTitle}
            desc={t.featureInstantDesc}
          />
          <Feature
            icon={<Shield className="h-6 w-6" />}
            title={t.featurePrivacyTitle}
            desc={t.featurePrivacyDesc}
          />
          <Feature
            icon={<Globe className="h-6 w-6" />}
            title={t.featureCustomTitle}
            desc={t.featureCustomDesc}
          />
        </div>
      </section>

      {/* ========== HOW TO USE (ruangmail cara-pakai style) ========== */}
      <section id="cara-pakai-section" style={{ background: 'transparent', padding: '20px 0 48px' }}>
        <div className="max-w-6xl mx-auto px-4">
          <div
            style={{
              background: 'var(--brutal-howto-bg)',
              border: '2px solid var(--ink)',
              borderRadius: 16,
              boxShadow: 'var(--brutal-shadow)',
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
        borderTop: '2px solid var(--ink)',
        background: 'transparent',
        isolation: 'isolate',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        flexWrap: 'wrap',
      }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', color: 'var(--text-primary)', fontWeight: 600 }}>
          <span>© 2026</span>
          <span style={{ opacity: 0.4 }}>|</span>
          <span>{resolvedAppName}</span>
          <span style={{ opacity: 0.4 }}>|</span>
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
          <Link href="/api-access" title="API Doc" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'inline-flex' }} onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; }} onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}>
            <Code2 className="h-4 w-4" />
          </Link>
        </div>
      </footer>
    </main>
  );
}

function Feature({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="brutal-card-lg feature-card" style={{ padding: '28px 24px', background: 'var(--surface)', textAlign: 'left' }}>
      <div className="feature-icon-badge" style={{ marginBottom: 16, padding: 12, borderRadius: 12, background: 'var(--brutal-bg)', border: '2px solid var(--ink)', display: 'inline-flex', color: 'var(--text-primary)' }}>
        {icon}
      </div>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 8, color: 'var(--text-primary)' }}>{title}</h3>
      <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, fontSize: '0.88rem' }}>{desc}</p>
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
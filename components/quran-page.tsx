'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Search, Play, Pause, Minus, Plus } from 'lucide-react';

import { AppShell, useAppChrome } from '@/components/app-shell';
import { cn } from '@/lib/utils';
import {
  getSurahs,
  getSurahDetail,
  pickUrl,
  type Surah,
  type SurahDetail,
  type Ayat,
} from '@/lib/quran';

const ARAB_FONTS = [
  '"Amiri Quran"',
  '"Scheherazade New"',
  '"Noto Naskh Arabic"',
  '"Lateef"',
  'serif',
].join(', ');

export function QuranPage() {
  return (
    <AppShell contentClassName="max-w-4xl">
      <QuranContent />
    </AppShell>
  );
}

function QuranContent() {
  const { t } = useAppChrome();
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [loadingSurahs, setLoadingSurahs] = useState(true);
  const [search, setSearch] = useState('');
  const [activeSurah, setActiveSurah] = useState<SurahDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Settings
  const [showLatin, setShowLatin] = useState(true);
  const [showIndonesia, setShowIndonesia] = useState(true);
  const [arabScale, setArabScale] = useState(28); // px

  // Audio
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    getSurahs()
      .then((data) => {
        if (!cancelled) setSurahs(data);
      })
      .catch(() => {
        if (!cancelled) setError(t.quranError);
      })
      .finally(() => {
        if (!cancelled) setLoadingSurahs(false);
      });
    return () => {
      cancelled = true;
    };
  }, [t.quranError]);

  const openSurah = useCallback(
    async (number: number) => {
      setLoadingDetail(true);
      setError(null);
      stopAudio();
      try {
        const detail = await getSurahDetail(number);
        setActiveSurah(detail);
      } catch {
        setError(t.quranError);
      } finally {
        setLoadingDetail(false);
      }
    },
    [t.quranError],
  );

  const playUrl = (url: string) => {
    if (!url) return;
    const el = audioRef.current;
    if (el) {
      if (el.src !== url) el.src = url;
      el.play().catch(() => setPlaying(false));
      setAudioUrl(url);
      setPlaying(true);
      return;
    }
    setAudioUrl(url);
    setPlaying(true);
  };

  const stopAudio = () => {
    if (audioRef.current) audioRef.current.pause();
    setAudioUrl(null);
    setPlaying(false);
  };

  const handleAudioEnd = () => setPlaying(false);

  const filtered = useMemo(() => {
    if (!search.trim()) return surahs;
    const q = search.toLowerCase();
    return surahs.filter(
      (s) =>
        s.namaLatin.toLowerCase().includes(q) ||
        s.nama.includes(search.trim()) ||
        s.arti.toLowerCase().includes(q),
    );
  }, [surahs, search]);

  const goSurah = (offset: number) => {
    if (!activeSurah) return;
    const target = activeSurah.nomor + offset;
    if (target < 1 || target > 114) return;
    openSurah(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const arabUrl = (a: Ayat) => pickUrl(a.audio);
  const fullUrl = activeSurah ? pickUrl(activeSurah.audioFull) : '';

  return (
    <div className="glass-card rounded-2xl border border-white/10 bg-white/5 p-6 md:p-8 space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-white">
          <BookOpen className="h-5 w-5 text-emerald-300" />
          <h1 className="text-2xl font-semibold">{t.quranTitle}</h1>
        </div>
        <p className="text-muted-foreground max-w-2xl">{t.quranSubtitle}</p>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-200">
          {error}
        </div>
      ) : null}

      {/* Daftar surah */}
      {!activeSurah ? (
        <div className="space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t.quranSearchPlaceholder}
              className="w-full rounded-lg border border-white/10 bg-black/40 pl-9 pr-3 py-2 text-sm text-white placeholder:text-white/40"
            />
          </div>
          {loadingSurahs ? (
            <p className="text-sm text-white/60">{t.quranLoadingSurahs}</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {filtered.map((s) => (
                <button
                  key={s.nomor}
                  type="button"
                  onClick={() => openSurah(s.nomor)}
                  className="flex items-center justify-between rounded-lg border border-white/10 bg-black/40 px-4 py-3 text-left text-sm text-white transition hover:bg-white/10"
                >
                  <span className="flex items-center gap-3">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 font-mono text-xs text-white/60">
                      {s.nomor}
                    </span>
                    <span>
                      <span className="block font-medium">{s.namaLatin}</span>
                      <span className="block text-xs text-white/50">{s.arti}</span>
                    </span>
                  </span>
                  <span className="flex items-center gap-2 text-white/40">
                    <span className="text-[10px] uppercase">{s.tempatTurun}</span>
                    <span className="text-xs">{s.jumlahAyat}</span>
                  </span>
                </button>
              ))}
              {filtered.length === 0 && <p className="text-sm text-white/60">{t.quranNoResult}</p>}
            </div>
          )}
        </div>
      ) : (
        /* Detail surah */
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                stopAudio();
                setActiveSurah(null);
              }}
              className="rounded-lg border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              ← {t.quranBack}
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => goSurah(-1)}
                disabled={activeSurah.nomor <= 1}
                className="rounded-lg border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => goSurah(1)}
                disabled={activeSurah.nomor >= 114}
                className="rounded-lg border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-30"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-black/40 p-5 text-center">
            <p
              className="text-4xl font-bold"
              style={{ fontFamily: ARAB_FONTS, color: 'var(--text-primary)' }}
            >
              {activeSurah.nama}
            </p>
            <p className="mt-2 text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              {activeSurah.namaLatin}
            </p>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              {t.quranSurahNo}: {activeSurah.nomor} · {activeSurah.arti} · {activeSurah.jumlahAyat}{' '}
              {t.quranAyahWord} · {activeSurah.tempatTurun}
            </p>
            {fullUrl && (
              <div className="mt-3 flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => (playing && audioUrl === fullUrl ? stopAudio() : playUrl(fullUrl))}
                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-300/30 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-400/20"
                >
                  {playing && audioUrl === fullUrl ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                  {t.quranPlayFull}
                </button>
                {/* Kontrol player native: selalu berfungsi tanpa autoplay policy */}
                <audio
                  key={`full-${activeSurah.nomor}`}
                  controls
                  preload="none"
                  className="w-full max-w-sm"
                  onPlay={() => {
                    if (audioUrl !== fullUrl) {
                      setAudioUrl(fullUrl);
                      setPlaying(true);
                    }
                  }}
                  onPause={() => audioUrl === fullUrl && setPlaying(false)}
                  onEnded={() => audioUrl === fullUrl && setPlaying(false)}
                >
                  <source src={fullUrl} type="audio/mpeg" />
                </audio>
              </div>
            )}
          </div>

          {/* Kontrol tampilan */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-black/40 p-3">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setArabScale((s) => Math.max(20, s - 2))}
                className="rounded-lg border border-white/10 bg-white/10 p-1.5 text-white transition hover:bg-white/20"
                aria-label={t.quranFontSmaller}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-12 text-center font-mono text-xs text-white/60">{arabScale}px</span>
              <button
                type="button"
                onClick={() => setArabScale((s) => Math.min(48, s + 2))}
                className="rounded-lg border border-white/10 bg-white/10 p-1.5 text-white transition hover:bg-white/20"
                aria-label={t.quranFontLarger}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <span className="mx-1 h-4 w-px bg-white/10" />
            <Toggle label={t.quranToggleLatin} checked={showLatin} onChange={setShowLatin} />
            <Toggle
              label={t.quranToggleTranslation}
              checked={showIndonesia}
              onChange={setShowIndonesia}
            />
          </div>

          {loadingDetail ? (
            <p className="text-sm text-white/60">{t.quranLoading}</p>
          ) : (
            <div className="space-y-4">
              {activeSurah.ayat.map((a) => (
                <div
                  key={a.nomorAyat}
                  className="rounded-lg border border-white/10 bg-black/40 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p
                      className="flex-1 text-right leading-[2]"
                      style={{
                        fontFamily: ARAB_FONTS,
                        fontSize: arabScale,
                        direction: 'rtl',
                        color: 'var(--text-primary)',
                      }}
                      lang="ar"
                    >
                      {a.teksArab}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        playing && audioUrl === arabUrl(a) ? stopAudio() : playUrl(arabUrl(a))
                      }
                      className="mt-1 shrink-0 rounded-lg border border-white/10 bg-white/10 p-2 transition hover:bg-white/20"
                      style={{ color: 'var(--text-primary)' }}
                      aria-label={t.quranPlayAyah}
                    >
                      {playing && audioUrl === arabUrl(a) ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {showLatin && (
                    <p
                      className="mt-2 font-mono text-sm"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {a.teksLatin}
                    </p>
                  )}
                  {showIndonesia && (
                    <p
                      className="mt-1 text-[15px] leading-relaxed"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <span
                        className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full border font-mono text-[10px]"
                        style={{ borderColor: 'var(--text-primary)', color: 'var(--text-muted)' }}
                      >
                        {a.nomorAyat}
                      </span>
                      {a.teksIndonesia}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Elemen audio global: satu `<audio>` yang selalu ter-render, dipakai untuk ayat maupun full */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio
        ref={audioRef}
        onEnded={handleAudioEnd}
        onError={handleAudioEnd}
        className="hidden"
      />
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/80 transition hover:bg-white/10"
      aria-pressed={checked}
    >
      <span
        className={cn(
          'relative h-4 w-7 rounded-full transition',
          checked ? 'bg-emerald-400/80' : 'bg-white/15',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all',
            checked ? 'left-3.5' : 'left-0.5',
          )}
        />
      </span>
      {label}
    </button>
  );
}

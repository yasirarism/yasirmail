'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Search, Play, Pause } from 'lucide-react';

import { AppShell, useAppChrome } from '@/components/app-shell';
import { cn } from '@/lib/utils';
import { getSurahs, getSurahDetail, type Surah, type SurahDetail, type Ayat } from '@/lib/quran';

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
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      setAudioUrl(null);
      setPlaying(false);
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

  const toggleAudio = (url: string) => {
    if (audioUrl === url && playing) {
      setPlaying(false);
      return;
    }
    setAudioUrl(url);
    setPlaying(true);
  };

  const handleAudioEnd = () => setPlaying(false);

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
              onClick={() => setActiveSurah(null)}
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
            <p className="text-2xl font-bold text-white" style={{ fontFamily: 'serif' }}>
              {activeSurah.nama}
            </p>
            <p className="mt-1 text-white/80">{activeSurah.namaLatin}</p>
            <p className="mt-1 text-sm text-white/50">
              {activeSurah.arti} · {activeSurah.jumlahAyat} {t.quranAyahWord} ·{' '}
              {activeSurah.tempatTurun}
            </p>
            {activeSurah.audioFull && (
              <div className="mt-3 flex justify-center">
                <AudioButton
                  url={activeSurah.audioFull}
                  isPlaying={playing && audioUrl === activeSurah.audioFull}
                  onToggle={() => toggleAudio(activeSurah.audioFull)}
                  onEnded={handleAudioEnd}
                  label={t.quranPlayFull}
                />
              </div>
            )}
          </div>

          {loadingDetail ? (
            <p className="text-sm text-white/60">{t.quranLoading}</p>
          ) : (
            <div className="space-y-3">
              {activeSurah.ayat.map((a) => (
                <div
                  key={a.nomorAyat}
                  className="rounded-lg border border-white/10 bg-black/40 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p
                      className="flex-1 text-right text-lg leading-loose text-white"
                      style={{ fontFamily: 'serif', direction: 'rtl' }}
                      lang="ar"
                    >
                      {a.teksArab}
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleAudio(a.audio)}
                      className="mt-0.5 rounded-lg border border-white/10 bg-white/10 p-1.5 text-white transition hover:bg-white/20"
                      aria-label={t.quranPlayAyah}
                    >
                      {playing && audioUrl === a.audio ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <p className="mt-2 font-mono text-xs text-white/50">
                    {a.nomorAyat} · {a.teksLatin}
                  </p>
                  <p className="mt-1 text-sm text-white/80">{a.teksIndonesia}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AudioButton({
  url,
  isPlaying,
  onToggle,
  onEnded,
  label,
}: {
  url: string;
  isPlaying: boolean;
  onToggle: () => void;
  onEnded: () => void;
  label: string;
}) {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setLoaded(false);
  }, [url]);
  return (
    <>
      <button
        type="button"
        onClick={onToggle}
        className="inline-flex items-center gap-2 rounded-lg border border-emerald-300/30 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-400/20"
      >
        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        {label}
      </button>
      {url && (
        // eslint-disable-next-line jsx-a11y/media-has-caption
        <audio
          src={url}
          autoPlay={isPlaying}
          onPlay={() => setLoaded(true)}
          onEnded={onEnded}
          onError={onEnded}
          className="hidden"
        />
      )}
    </>
  );
}

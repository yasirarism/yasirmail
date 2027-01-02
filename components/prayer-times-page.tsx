'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { MoonStar, Volume2 } from 'lucide-react';
import { format } from 'date-fns';
import { id, enUS } from 'date-fns/locale';

import { AppShell, useAppChrome } from '@/components/app-shell';
import { cn } from '@/lib/utils';
import {
  DEFAULT_CITY_ID,
  FAVORITE_CITIES,
  type City,
  type DailyPrayerSchedule,
  getCities,
  getPrayerSchedule,
} from '@/lib/prayer-times';

const DEFAULT_CITY = DEFAULT_CITY_ID; // KAB. BOYOLALI

type RowKey = 'imsak' | 'subuh' | 'terbit' | 'dhuha' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';

const ROWS: RowKey[] = ['imsak', 'subuh', 'terbit', 'dhuha', 'dzuhur', 'ashar', 'maghrib', 'isya'];

const toMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

export function PrayerTimesPage() {
  return (
    <AppShell contentClassName="max-w-4xl">
      <PrayerContent />
    </AppShell>
  );
}

function PrayerContent() {
  const { t, locale } = useAppChrome();
  const dfnsLocale = locale === 'id' ? id : enUS;

  const [cityId, setCityId] = useState<string>(DEFAULT_CITY);
  const [cities, setCities] = useState<City[]>(FAVORITE_CITIES);
  const [date, setDate] = useState<Date>(new Date());
  const [schedule, setSchedule] = useState<DailyPrayerSchedule | null>(null);
  const [cityInfo, setCityInfo] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCities()
      .then((all) => setCities(all))
      .catch(() => setCities(FAVORITE_CITIES));
  }, []);

  const load = useCallback(
    async (targetCity: string, targetDate: Date) => {
      setLoading(true);
      setError(null);
      try {
        const { city, schedule: sched } = await getPrayerSchedule(targetCity, targetDate);
        setSchedule(sched);
        setCityInfo(city.lokasi);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load schedule');
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    load(cityId, date);
  }, [cityId, date, load]);

  const now = useMemo(() => new Date(), []);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const nextPrayer = useMemo(() => {
    if (!schedule) return null;
    const future = ROWS.map((key) => ({
      key,
      label: t[`prayerTime_${key}`],
      minutes: toMinutes(schedule[key]),
      time: schedule[key],
    })).filter((item) => item.minutes >= nowMinutes);
    const candidate = future.length > 0 ? future[0] : (() => {
      const first = ROWS[0];
      return { key: first, label: t[`prayerTime_${first}`], minutes: toMinutes(schedule[first]), time: schedule[first] };
    })();
    return { ...candidate, isTomorrow: future.length === 0 };
  }, [schedule, nowMinutes, t]);

  const [nowTs, setNowTs] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNowTs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const diffSeconds = useMemo(() => {
    if (!nextPrayer) return 0;
    const base = nowTs - (nowTs % 60000);
    const target = base + nextPrayer.minutes * 60000;
    return Math.max(0, Math.round((target - nowTs) / 1000));
  }, [nextPrayer, nowTs]);

  const countdown = useMemo(() => {
    const h = Math.floor(diffSeconds / 3600);
    const m = Math.floor((diffSeconds % 3600) / 60);
    const s = diffSeconds % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return { h: pad(h), m: pad(m), s: pad(s) };
  }, [diffSeconds]);

  const highlightRow = useMemo(() => nextPrayer?.key ?? null, [nextPrayer]);

  const formatDateInput = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  return (
    <div className="glass-card rounded-2xl border border-white/10 bg-white/5 p-6 md:p-8 space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-white">
          <MoonStar className="h-5 w-5 text-emerald-300" />
          <h1 className="text-2xl font-semibold">{t.prayerTitle}</h1>
        </div>
        <p className="text-muted-foreground max-w-2xl">{t.prayerSubtitle}</p>
      </div>

      {/* Hero: waktu adzan berikutnya + countdown */}
      {!loading && schedule && nextPrayer ? (
        <div className="rounded-2xl border border-emerald-300/30 bg-emerald-400/10 p-5 text-center">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-200">
            <Volume2 className="h-4 w-4" />
            {t.prayerNextAdzan} · {cityInfo}
          </p>
          <p className="mt-1 text-lg font-semibold text-white">
            {nextPrayer.label} {nextPrayer.time}
          </p>
          <p className="mt-2 font-mono text-4xl font-bold tracking-widest text-white">
            {countdown.h}:{countdown.m}:{countdown.s}
          </p>
          <p className="mt-1 text-xs text-white/50">
            {nextPrayer.isTomorrow ? `→ ${t.prayerTomorrow} · ` : ''}
            {format(date, 'EEEE, d MMMM yyyy', { locale: dfnsLocale })}
          </p>
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-black/40 p-4 space-y-2">
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
            {t.prayerCityLabel}
          </label>
          <select
            value={cityId}
            onChange={(event) => setCityId(event.target.value)}
            className="w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-white [&>option]:bg-black"
          >
            {cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city.lokasi}
              </option>
            ))}
          </select>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/40 p-4 space-y-2">
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
            {t.prayerDateLabel}
          </label>
          <input
            type="date"
            value={formatDateInput(date)}
            onChange={(event) => {
              if (event.target.value) setDate(new Date(event.target.value + 'T00:00:00'));
            }}
            className="w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-white [color-scheme:dark]"
          />
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-200">
          {t.prayerError}: {error}
        </div>
      ) : schedule ? (
        <div className="grid gap-2">
          {ROWS.map((key) => {
            const isHighlight = highlightRow === key;
            return (
              <div
                key={key}
                className={cn(
                  'flex items-center justify-between rounded-lg border px-4 py-3 text-sm transition',
                  isHighlight
                    ? 'border-emerald-300/40 bg-emerald-400/10 text-white'
                    : 'border-white/10 bg-black/40 text-white/90',
                )}
              >
                <span className="font-medium">{t[`prayerTime_${key}`]}</span>
                <span className={cn('font-mono text-base', isHighlight && 'font-bold text-emerald-200')}>
                  {schedule[key]}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-white/10 bg-black/40 p-4 text-sm text-white/60">
          {loading ? t.prayerLoading : t.prayerEmpty}
        </div>
      )}
    </div>
  );
}

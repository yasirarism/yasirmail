'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { MoonStar } from 'lucide-react';
import { format, subDays, addDays } from 'date-fns';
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

type RowKey = 'imsak' | 'subuh' | 'terbit' | 'dhuha' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';

const ROWS: RowKey[] = ['imsak', 'subuh', 'terbit', 'dhuha', 'dzuhur', 'ashar', 'maghrib', 'isya'];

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

  const [cityId, setCityId] = useState<string>(DEFAULT_CITY_ID);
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

  const highlightRow = useMemo(() => {
    if (!schedule) return null;
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    let best: RowKey | null = null;
    let bestDiff = Infinity;
    for (const key of ROWS) {
      const [h, m] = schedule[key].split(':').map(Number);
      const minutes = h * 60 + m;
      const diff = minutes - nowMinutes;
      if (diff >= 0 && diff < bestDiff) {
        best = key;
        bestDiff = diff;
      }
    }
    return best;
  }, [schedule]);

  const changeDate = (offset: number) => {
    const next = offset < 0 ? subDays(date, 1) : addDays(date, 1);
    setDate(next);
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
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => changeDate(-1)}
              className="rounded-lg border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              {t.calendarPrev}
            </button>
            <span className="flex-1 rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-center text-sm text-white">
              {format(date, 'EEEE, d MMMM yyyy', { locale: dfnsLocale })}
            </span>
            <button
              type="button"
              onClick={() => changeDate(1)}
              className="rounded-lg border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              {t.calendarNext}
            </button>
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-200">
          {t.prayerError}: {error}
        </div>
      ) : schedule ? (
        <>
          <div className="rounded-xl border border-white/10 bg-black/40 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
              {t.prayerCityLabel}: {cityInfo}
            </p>
          </div>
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
        </>
      ) : (
        <div className="rounded-xl border border-white/10 bg-black/40 p-4 text-sm text-white/60">
          {loading ? t.prayerLoading : t.prayerEmpty}
        </div>
      )}
    </div>
  );
}

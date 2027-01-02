'use client';

import { useMemo, useState } from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';
import { addMonths, format, getDay, isSameMonth, isSameDay, startOfMonth, subMonths } from 'date-fns';
import { id, enUS } from 'date-fns/locale';

import { AppShell, useAppChrome } from '@/components/app-shell';
import { cn } from '@/lib/utils';
import { getMonthHolidays, getHoliday } from '@/lib/indonesian-holidays';

const WEEKDAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

export function CalendarPage() {
  return (
    <AppShell contentClassName="max-w-4xl">
      <CalendarContent />
    </AppShell>
  );
}

function CalendarContent() {
  const { t, locale } = useAppChrome();
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(today));
  const [selected, setSelected] = useState<Date | null>(today);
  const dfnsLocale = locale === 'id' ? id : enUS;

  const firstDayOffset = getDay(startOfMonth(currentMonth));

  const monthName = format(currentMonth, 'MMMM yyyy', { locale: dfnsLocale });
  const cells = useMemo(() => {
    const result: (Date | null)[] = [];
    for (let i = 0; i < firstDayOffset; i++) result.push(null);
    const daysInMonth = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + 1,
      0,
    ).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
      result.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d));
    }
    return result;
  }, [currentMonth, firstDayOffset]);

  const monthHolidays = useMemo(
    () => getMonthHolidays(currentMonth.getFullYear(), currentMonth.getMonth()),
    [currentMonth],
  );

  const weekdays = WEEKDAY_KEYS.map((key) => t.calendarWeekdays[key]);

  const prevMonth = () => setCurrentMonth((m) => subMonths(m, 1));
  const nextMonth = () => setCurrentMonth((m) => addMonths(m, 1));

  const selectedHoliday = selected ? getHoliday(selected) : null;

  return (
    <div className="glass-card rounded-2xl border border-white/10 bg-white/5 p-6 md:p-8 space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-white">
          <CalendarIcon className="h-5 w-5 text-blue-300" />
          <h1 className="text-2xl font-semibold">{t.calendarTitle}</h1>
        </div>
        <p className="text-muted-foreground max-w-2xl">{t.calendarSubtitle}</p>
      </div>

      <div className="rounded-xl border border-white/10 bg-black/40 p-4">
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Previous month"
            className="rounded-lg border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            {t.calendarPrev}
          </button>
          <p className="text-sm font-semibold text-white">{monthName}</p>
          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            className="rounded-lg border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            {t.calendarNext}
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {weekdays.map((day) => (
            <div
              key={day}
              className="py-1 text-[11px] font-semibold uppercase tracking-wider text-white/50"
            >
              {day}
            </div>
          ))}
          {cells.map((date, index) => {
            if (!date) {
              return <div key={`empty-${index}`} className="py-2" />;
            }
            const inMonth = isSameMonth(date, currentMonth);
            const isToday = isSameDay(date, today);
            const holiday = getHoliday(date);
            const isHoliday = !!holiday;
            const isCuti = holiday?.type === 'cuti';
            const isSelected = selected ? isSameDay(date, selected) : false;
            return (
              <button
                key={date.toISOString()}
                type="button"
                onClick={() => setSelected(date)}
                className={cn(
                  'relative rounded-lg py-2 text-sm transition',
                  inMonth ? 'text-white hover:bg-white/10' : 'text-white/30 hover:bg-white/5',
                  isToday && 'ring-1 ring-inset ring-white/40',
                  isSelected && 'bg-white/20 font-semibold text-white',
                )}
              >
                {date.getDate()}
                {isHoliday && (
                  <span
                    className={cn(
                      'absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full',
                      isCuti ? 'bg-orange-300' : 'bg-red-400',
                    )}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-center gap-4 text-[11px] text-white/50">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
            {t.calendarLegendNational}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-300" />
            {t.calendarLegendCuti}
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-black/40 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
          {t.calendarSelectedLabel}
        </p>
        <p className="mt-3 text-3xl font-bold text-white">
          {selected ? format(selected, 'EEEE, d MMMM yyyy', { locale: dfnsLocale }) : '--'}
        </p>
        {selectedHoliday && (
          <span
            className={cn(
              'mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold',
              selectedHoliday.type === 'cuti'
                ? 'bg-orange-300/15 text-orange-200'
                : 'bg-red-400/15 text-red-200',
            )}
          >
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                selectedHoliday.type === 'cuti' ? 'bg-orange-300' : 'bg-red-400',
              )}
            />
            {selectedHoliday.type === 'cuti' ? t.calendarCutiBadge : t.calendarNationalBadge}:{' '}
            {selectedHoliday.name}
          </span>
        )}
      </div>

      <div className="rounded-xl border border-white/10 bg-black/40 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
          {t.calendarMonthHolidaysLabel}
        </p>
        {monthHolidays.length === 0 ? (
          <p className="mt-3 text-sm text-white/60">{t.calendarMonthHolidaysEmpty}</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {monthHolidays.map(({ date, holiday }) => (
              <li key={date.toISOString()} className="flex items-center gap-2 text-sm text-white/90">
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full shrink-0',
                    holiday.type === 'cuti' ? 'bg-orange-300' : 'bg-red-400',
                  )}
                />
                <span className="text-white/70">{format(date, 'd MMM', { locale: dfnsLocale })}</span>
                <span>{holiday.name}</span>
                {holiday.type === 'cuti' && (
                  <span className="rounded bg-orange-300/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-orange-200">
                    {t.calendarCutiBadge}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

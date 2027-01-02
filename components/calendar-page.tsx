'use client';

import { useMemo, useState } from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';
import { addMonths, format, getDay, isSameMonth, isSameDay, startOfMonth, subMonths } from 'date-fns';
import { id, enUS } from 'date-fns/locale';

import { AppShell, useAppChrome } from '@/components/app-shell';
import { cn } from '@/lib/utils';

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

  const weekdays = WEEKDAY_KEYS.map((key) => t.calendarWeekdays[key]);

  const prevMonth = () => setCurrentMonth((m) => subMonths(m, 1));
  const nextMonth = () => setCurrentMonth((m) => addMonths(m, 1));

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
            const isSelected = selected ? isSameDay(date, selected) : false;
            return (
              <button
                key={date.toISOString()}
                type="button"
                onClick={() => setSelected(date)}
                className={cn(
                  'rounded-lg py-2 text-sm transition',
                  inMonth ? 'text-white hover:bg-white/10' : 'text-white/30 hover:bg-white/5',
                  isToday && 'ring-1 ring-inset ring-white/40',
                  isSelected && 'bg-white/20 font-semibold text-white',
                )}
              >
                {date.getDate()}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-black/40 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
          {t.calendarSelectedLabel}
        </p>
        <p className="mt-3 text-3xl font-bold text-white">
          {selected ? format(selected, 'EEEE, d MMMM yyyy', { locale: dfnsLocale }) : '--'}
        </p>
      </div>
    </div>
  );
}

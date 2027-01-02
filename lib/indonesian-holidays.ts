export type HolidayType = 'national' | 'cuti';

export interface IndonesianHoliday {
  name: string;
  type: HolidayType;
}

// Hari libur nasional & cuti bersama (SKB 3 Menteri) 2025-2027.
// Sumber: Kemenko PMK / Setneg / Kemnaker. Perpanjangan tahun = tambahkan di sini.
export const INDONESIAN_HOLIDAYS: Record<string, IndonesianHoliday> = {
  // ===== 2025 =====
  '2025-01-01': { name: 'Tahun Baru 2025 Masehi', type: 'national' },
  '2025-01-27': { name: 'Isra Mikraj Nabi Muhammad SAW', type: 'national' },
  '2025-01-28': { name: 'Tahun Baru Imlek 2576 Kongzili', type: 'cuti' },
  '2025-01-29': { name: 'Tahun Baru Imlek 2576 Kongzili', type: 'national' },
  '2025-03-28': { name: 'Hari Suci Nyepi (Tahun Baru Saka 1947)', type: 'cuti' },
  '2025-03-29': { name: 'Hari Suci Nyepi (Tahun Baru Saka 1947)', type: 'national' },
  '2025-03-31': { name: 'Idulfitri 1446 Hijriah', type: 'national' },
  '2025-04-01': { name: 'Idulfitri 1446 Hijriah', type: 'national' },
  '2025-04-02': { name: 'Cuti Bersama Idulfitri 1446 Hijriah', type: 'cuti' },
  '2025-04-03': { name: 'Cuti Bersama Idulfitri 1446 Hijriah', type: 'cuti' },
  '2025-04-04': { name: 'Cuti Bersama Idulfitri 1446 Hijriah', type: 'cuti' },
  '2025-04-07': { name: 'Cuti Bersama Idulfitri 1446 Hijriah', type: 'cuti' },
  '2025-04-18': { name: 'Wafat Yesus Kristus', type: 'national' },
  '2025-04-20': { name: 'Kebangkitan Yesus Kristus (Paskah)', type: 'national' },
  '2025-05-01': { name: 'Hari Buruh Internasional', type: 'national' },
  '2025-05-12': { name: 'Hari Raya Waisak 2569 BE', type: 'national' },
  '2025-05-13': { name: 'Cuti Bersama Hari Raya Waisak 2569 BE', type: 'cuti' },
  '2025-05-29': { name: 'Kenaikan Yesus Kristus', type: 'national' },
  '2025-05-30': { name: 'Cuti Bersama Kenaikan Yesus Kristus', type: 'cuti' },
  '2025-06-01': { name: 'Hari Lahir Pancasila', type: 'national' },
  '2025-06-06': { name: 'Iduladha 1446 Hijriah', type: 'national' },
  '2025-06-09': { name: 'Cuti Bersama Iduladha 1446 Hijriah', type: 'cuti' },
  '2025-06-27': { name: '1 Muharam Tahun Baru Islam 1447 Hijriah', type: 'national' },
  '2025-08-17': { name: 'Proklamasi Kemerdekaan RI', type: 'national' },
  '2025-08-18': { name: 'Cuti Bersama Proklamasi Kemerdekaan', type: 'cuti' },
  '2025-09-05': { name: 'Maulid Nabi Muhammad SAW', type: 'national' },
  '2025-12-25': { name: 'Kelahiran Yesus Kristus', type: 'national' },
  '2025-12-26': { name: 'Cuti Bersama Kelahiran Yesus Kristus', type: 'cuti' },
  // ===== 2026 =====
  '2026-01-01': { name: 'Tahun Baru 2026 Masehi', type: 'national' },
  '2026-01-16': { name: 'Isra Mikraj Nabi Muhammad SAW', type: 'national' },
  '2026-02-16': { name: 'Cuti Bersama Tahun Baru Imlek 2577 Kongzili', type: 'cuti' },
  '2026-02-17': { name: 'Tahun Baru Imlek 2577 Kongzili', type: 'national' },
  '2026-03-18': { name: 'Cuti Bersama Hari Suci Nyepi (Tahun Baru Saka 1948)', type: 'cuti' },
  '2026-03-19': { name: 'Hari Suci Nyepi (Tahun Baru Saka 1948)', type: 'national' },
  '2026-03-20': { name: 'Cuti Bersama Idulfitri 1447 Hijriah', type: 'cuti' },
  '2026-03-21': { name: 'Idulfitri 1447 Hijriah', type: 'national' },
  '2026-03-22': { name: 'Idulfitri 1447 Hijriah', type: 'national' },
  '2026-03-23': { name: 'Cuti Bersama Idulfitri 1447 Hijriah', type: 'cuti' },
  '2026-03-24': { name: 'Cuti Bersama Idulfitri 1447 Hijriah', type: 'cuti' },
  '2026-04-03': { name: 'Wafat Yesus Kristus', type: 'national' },
  '2026-04-05': { name: 'Kebangkitan Yesus Kristus (Paskah)', type: 'national' },
  '2026-05-01': { name: 'Hari Buruh Internasional', type: 'national' },
  '2026-05-14': { name: 'Kenaikan Yesus Kristus', type: 'national' },
  '2026-05-15': { name: 'Cuti Bersama Kenaikan Yesus Kristus', type: 'cuti' },
  '2026-05-27': { name: 'Iduladha 1447 Hijriah', type: 'national' },
  '2026-05-28': { name: 'Cuti Bersama Iduladha 1447 Hijriah', type: 'cuti' },
  '2026-05-31': { name: 'Hari Raya Waisak 2570 BE', type: 'national' },
  '2026-06-01': { name: 'Hari Lahir Pancasila', type: 'national' },
  '2026-06-16': { name: '1 Muharam Tahun Baru Islam 1448 Hijriah', type: 'national' },
  '2026-08-17': { name: 'Proklamasi Kemerdekaan RI', type: 'national' },
  '2026-08-25': { name: 'Maulid Nabi Muhammad SAW', type: 'national' },
  '2026-12-24': { name: 'Cuti Bersama Kelahiran Yesus Kristus', type: 'cuti' },
  '2026-12-25': { name: 'Kelahiran Yesus Kristus', type: 'national' },
  // ===== 2027 =====
  '2027-01-01': { name: 'Tahun Baru 2027 Masehi', type: 'national' },
  '2027-01-05': { name: 'Isra Mikraj Nabi Muhammad SAW', type: 'national' },
  '2027-02-05': { name: 'Cuti Bersama Tahun Baru Imlek 2578 Kongzili', type: 'cuti' },
  '2027-02-06': { name: 'Tahun Baru Imlek 2578 Kongzili', type: 'national' },
  '2027-03-08': { name: 'Hari Suci Nyepi (Tahun Baru Saka 1949)', type: 'national' },
  '2027-03-09': { name: 'Cuti Bersama Idulfitri 1448 Hijriah', type: 'cuti' },
  '2027-03-10': { name: 'Idulfitri 1448 Hijriah', type: 'national' },
  '2027-03-11': { name: 'Idulfitri 1448 Hijriah', type: 'national' },
  '2027-03-12': { name: 'Cuti Bersama Idulfitri 1448 Hijriah', type: 'cuti' },
  '2027-03-15': { name: 'Cuti Bersama Idulfitri 1448 Hijriah', type: 'cuti' },
  '2027-03-25': { name: 'Cuti Bersama Wafat Yesus Kristus', type: 'cuti' },
  '2027-03-26': { name: 'Wafat Yesus Kristus', type: 'national' },
  '2027-03-28': { name: 'Kebangkitan Yesus Kristus (Paskah)', type: 'national' },
  '2027-05-01': { name: 'Hari Buruh Internasional', type: 'national' },
  '2027-05-06': { name: 'Kenaikan Yesus Kristus', type: 'national' },
  '2027-05-17': { name: 'Iduladha 1448 Hijriah', type: 'national' },
  '2027-05-18': { name: 'Cuti Bersama Iduladha 1448 Hijriah', type: 'cuti' },
  '2027-05-19': { name: 'Cuti Bersama Hari Raya Waisak 2571 BE', type: 'cuti' },
  '2027-05-20': { name: 'Hari Raya Waisak 2571 BE', type: 'national' },
  '2027-06-01': { name: 'Hari Lahir Pancasila', type: 'national' },
  '2027-06-06': { name: '1 Muharam Tahun Baru Islam 1449 Hijriah', type: 'national' },
  '2027-08-15': { name: 'Maulid Nabi Muhammad SAW', type: 'national' },
  '2027-08-17': { name: 'Proklamasi Kemerdekaan RI', type: 'national' },
  '2027-12-24': { name: 'Cuti Bersama Kelahiran Yesus Kristus (Natal)', type: 'cuti' },
  '2027-12-25': { name: 'Kelahiran Yesus Kristus (Natal)', type: 'national' },
  '2027-12-26': { name: 'Isra Mikraj Nabi Muhammad SAW', type: 'national' },
};

const toKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;

export const getHoliday = (date: Date): IndonesianHoliday | null =>
  INDONESIAN_HOLIDAYS[toKey(date)] ?? null;

export const getMonthHolidays = (
  year: number,
  month: number,
): { date: Date; holiday: IndonesianHoliday }[] => {
  const result: { date: Date; holiday: IndonesianHoliday }[] = [];
  const lastDay = new Date(year, month + 1, 0).getDate();
  for (let d = 1; d <= lastDay; d++) {
    const date = new Date(year, month, d);
    const holiday = getHoliday(date);
    if (holiday) result.push({ date, holiday });
  }
  return result.sort((a, b) => a.date.getTime() - b.date.getTime());
};

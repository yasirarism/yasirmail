export type DailyPrayerSchedule = {
  date: string; // YYYY-MM-DD
  imsak: string;
  subuh: string;
  terbit: string;
  dhuha: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
};

export type City = {
  id: string;
  lokasi: string;
};

const MYQURAN_BASE = 'https://api.myquran.com/v2';
const PRAYER_CACHE_MS = 24 * 60 * 60 * 1000; // jadwal harian tetap seharian
const CITIES_CACHE_MS = 7 * 24 * 60 * 60 * 1000; // daftar kota jarang berubah

// ID kota default dari myquran
export const DEFAULT_CITY_ID = '1405'; // KAB. BOYOLALI

export const FAVORITE_CITIES: City[] = [
  { id: '1405', lokasi: 'Kab. Boyolali' },
  { id: '1301', lokasi: 'Kota Jakarta' },
  { id: '1505', lokasi: 'Kota Yogyakarta' },
  { id: '1813', lokasi: 'Kota Malang' },
  { id: '1219', lokasi: 'Kota Bandung' },
  { id: '1638', lokasi: 'Kota Surabaya' },
  { id: '1433', lokasi: 'Kota Semarang' },
  { id: '0228', lokasi: 'Kota Medan' },
  { id: '0119', lokasi: 'Kota Banda Aceh' },
  { id: '0412', lokasi: 'Kota Pekanbaru' },
  { id: '0816', lokasi: 'Kota Palembang' },
  { id: '1107', lokasi: 'Kota Tangerang' },
  { id: '1222', lokasi: 'Kota Bogor' },
  { id: '1221', lokasi: 'Kota Bekasi' },
  { id: '1225', lokasi: 'Kota Depok' },
  { id: '2308', lokasi: 'Kota Balikpapan' },
  { id: '2622', lokasi: 'Kota Makassar' },
  { id: '3329', lokasi: 'Kota Jayapura' },
];

const clientCache: Record<string, { fetchedAt: number; data: unknown }> = {};

const fetchWithTimeout = async (url: string, timeoutMs = 15000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as unknown;
  } finally {
    clearTimeout(timer);
  }
};

const cached = async <T>(cacheKey: string, ttlMs: number, loader: () => Promise<T>): Promise<T> => {
  const entry = clientCache[cacheKey];
  if (entry && Date.now() - entry.fetchedAt < ttlMs) {
    return entry.data as T;
  }
  const data = await loader();
  clientCache[cacheKey] = { fetchedAt: Date.now(), data };
  return data;
};

export const formatDateKey = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getCities = async (): Promise<City[]> =>
  cached('cities', CITIES_CACHE_MS, async () => {
    const res = (await fetchWithTimeout(`${MYQURAN_BASE}/sholat/kota/semua`)) as {
      status?: boolean;
      data?: City[];
    };
    if (!res.data) throw new Error('Cities not found');
    return res.data;
  });

export const getPrayerSchedule = async (
  cityId: string,
  date: Date,
): Promise<{ city: City; schedule: DailyPrayerSchedule }> => {
  const dateKey = formatDateKey(date);
  const res = (await fetchWithTimeout(
    `${MYQURAN_BASE}/sholat/jadwal/${encodeURIComponent(cityId)}/${dateKey}`,
  )) as {
    status?: boolean;
    data?: { id?: string; lokasi: string; daerah?: string; jadwal?: DailyPrayerSchedule };
  };
  const data = res.data;
  if (!data?.jadwal) throw new Error('Schedule not found');
  return {
    city: { id: String(data.id ?? cityId), lokasi: data.lokasi || data.daerah || cityId },
    schedule: data.jadwal,
  };
};

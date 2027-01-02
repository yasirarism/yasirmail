export type Surah = {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tempatTurun: string;
  arti: string;
  deskripsi: string;
  audioFull: string;
};

export type Ayat = {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
  audio: string;
};

export type SurahDetail = Surah & {
  ayat: Ayat[];
  suratSelanjutnya: { nomor: number; nama: string; namaLatin: string } | null;
  suratSebelumnya: { nomor: number; nama: string; namaLatin: string } | null;
};

const EQURAN_BASE = 'https://equran.id/api/v2';
const CACHE_MS = 7 * 24 * 60 * 60 * 1000;
const clientCache: Record<string, { fetchedAt: number; data: unknown }> = {};

const fetchJson = async <T>(url: string, timeoutMs = 20000): Promise<T> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
};

const cached = async <T>(cacheKey: string, ttlMs: number, loader: () => Promise<T>): Promise<T> => {
  const entry = clientCache[cacheKey];
  if (entry && Date.now() - entry.fetchedAt < ttlMs) return entry.data as T;
  const data = await loader();
  clientCache[cacheKey] = { fetchedAt: Date.now(), data };
  return data;
};

export const getSurahs = (): Promise<Surah[]> =>
  cached('surahs', CACHE_MS, async () => {
    const res = (await fetchJson<{ data: Surah[] }>(`${EQURAN_BASE}/surat`)).data;
    return res;
  });

export const getSurahDetail = (number: number): Promise<SurahDetail> =>
  cached(`surah-${number}`, CACHE_MS, async () => {
    const res = (await fetchJson<{ data: SurahDetail }>(`${EQURAN_BASE}/surat/${number}`)).data;
    return res;
  });

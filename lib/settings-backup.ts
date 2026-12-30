import { storage } from '@/lib/storage';
import {
  API_SETTINGS_KEY,
  BLOCKLIST_SETTINGS_KEY,
  BRANDING_SETTINGS_KEY,
  DOMAINS_SETTINGS_KEY,
  HOMEPAGE_LOCK_SETTINGS_KEY,
  IMAP_SETTINGS_KEY,
  RETENTION_SETTINGS_KEY,
  TELEGRAM_SETTINGS_KEY,
  THEME_SETTINGS_KEY,
} from '@/lib/admin-auth';
import { isVisualTheme } from '@/lib/theme';
import { normalizeThemeVersion } from '@/lib/theme-settings';

const BACKUP_APP = 'yasirmail';
const BACKUP_VERSION = 1;

type SettingsObject = Record<string, unknown>;
type Check = (value: unknown) => boolean;

const isString: Check = (value) => typeof value === 'string';
const isBoolean: Check = (value) => typeof value === 'boolean';
const isPositive: Check = (value) =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;
const isStringList: Check = (value) => Array.isArray(value) && value.every(isString);

const SECTIONS: Record<string, { key: string; fields: Record<string, Check> }> = {
  branding: {
    key: BRANDING_SETTINGS_KEY,
    fields: { appName: isString, headerTitle: isString, headerDescription: isString, announcement: isString },
  },
  domains: { key: DOMAINS_SETTINGS_KEY, fields: { domains: isStringList } },
  retention: { key: RETENTION_SETTINGS_KEY, fields: { seconds: isPositive } },
  theme: {
    key: THEME_SETTINGS_KEY,
    fields: { defaultTheme: (value) => typeof value === 'string' && isVisualTheme(value) },
  },
  telegram: {
    key: TELEGRAM_SETTINGS_KEY,
    fields: { enabled: isBoolean, botToken: isString, chatId: isString, allowedDomains: isStringList },
  },
  homepageLock: {
    key: HOMEPAGE_LOCK_SETTINGS_KEY,
    fields: { enabled: isBoolean, passwordHash: isString },
  },
  imap: {
    key: IMAP_SETTINGS_KEY,
    fields: {
      enabled: isBoolean,
      host: isString,
      port: isPositive,
      user: isString,
      password: isString,
      tls: isBoolean,
      rejectUnauthorized: isBoolean,
      maxFetch: isPositive,
    },
  },
  // appUrl sengaja tidak ikut: nilainya khusus tiap deployment
  api: {
    key: API_SETTINGS_KEY,
    fields: {
      githubClientId: isString,
      githubClientSecret: isString,
      googleClientId: isString,
      googleClientSecret: isString,
      requireApiKey: isBoolean,
    },
  },
  blocklist: { key: BLOCKLIST_SETTINGS_KEY, fields: { senders: isStringList, addresses: isStringList } },
};

export class InvalidBackupError extends Error {}

const toObject = (value: unknown): SettingsObject | null => {
  let parsed = value;
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      return null;
    }
  }
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
    ? (parsed as SettingsObject)
    : null;
};

export const exportSettings = async () => {
  const settings: Record<string, SettingsObject> = {};
  for (const [name, { key, fields }] of Object.entries(SECTIONS)) {
    const stored = toObject(await storage.get(key));
    if (!stored) continue;
    const entries = Object.entries(stored).filter(([field, value]) => fields[field]?.(value));
    if (entries.length > 0) settings[name] = Object.fromEntries(entries);
  }
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    settings,
  };
};

export const importSettings = async (payload: unknown) => {
  const backup = toObject(payload);
  const settings = toObject(backup?.settings);
  if (backup?.app !== BACKUP_APP || backup.version !== BACKUP_VERSION || !settings) {
    throw new InvalidBackupError('File bukan backup pengaturan Yasirmail yang didukung.');
  }

  const pending: { name: string; key: string; value: SettingsObject }[] = [];
  for (const [name, { key, fields }] of Object.entries(SECTIONS)) {
    if (settings[name] === undefined) continue;
    const section = toObject(settings[name]);
    if (!section) throw new InvalidBackupError(`Bagian "${name}" tidak valid.`);
    const value: SettingsObject = {};
    for (const [field, check] of Object.entries(fields)) {
      if (section[field] === undefined) continue;
      if (!check(section[field])) {
        throw new InvalidBackupError(`Nilai "${name}.${field}" tidak valid.`);
      }
      value[field] = section[field];
    }
    if (Object.keys(value).length > 0) pending.push({ name, key, value });
  }
  if (pending.length === 0) {
    throw new InvalidBackupError('Tidak ada pengaturan yang bisa diimpor.');
  }

  for (const { name, key, value } of pending) {
    const current = toObject(await storage.get(key)) || {};
    const next: SettingsObject = { ...current, ...value, updatedAt: new Date().toISOString() };
    if (name === 'theme') next.themeVersion = normalizeThemeVersion(current.themeVersion) + 1;
    await storage.set(key, next);
  }
  return pending.map(({ name }) => name);
};

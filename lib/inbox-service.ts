import { inboxKey, lastUidKey } from '@/lib/storage-keys';
import { storage } from '@/lib/storage';
import { RETENTION_SETTINGS_KEY, IMAP_SETTINGS_KEY } from '@/lib/admin-auth';
import { isImapSupported } from '@/lib/runtime';
import { getBlocklist, isAddressBlocked, isSenderBlocked } from '@/lib/blocklist';

type RetentionSettings = { seconds: number };
type ImapSettings = { enabled?: boolean };

const parseRetentionSettings = (value: unknown): RetentionSettings | null => {
  if (!value) return null;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as RetentionSettings;
    } catch {
      return null;
    }
  }
  if (typeof value === 'object') return value as RetentionSettings;
  return null;
};

const parseImapSettings = (value: unknown): ImapSettings | null => {
  if (!value) return null;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as ImapSettings;
    } catch {
      return null;
    }
  }
  if (typeof value === 'object') return value as ImapSettings;
  return null;
};

export const getRetentionSeconds = async () => {
  const raw = await storage.get(RETENTION_SETTINGS_KEY);
  return parseRetentionSettings(raw)?.seconds || 86400;
};

const stripHeaderLines = (value: string) =>
  value
    .split('\n')
    .filter((line) => !/^(delivered-to|from|to|cc|subject|date|message-id):/i.test(line.trim()))
    .join('\n')
    .trim();

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const normalizeEmailPayload = (item: unknown) => {
  if (!item || typeof item !== 'object') return item;
  const email = item as Record<string, unknown>;
  const text = typeof email.text === 'string' ? email.text : '';
  const cleanedText = stripHeaderLines(text);
  const html = typeof email.html === 'string' ? email.html : '';
  const hasHtml = /<[^>]+>/.test(html);
  return {
    ...email,
    text: cleanedText || text,
    html: hasHtml ? html : `<p>${escapeHtml(cleanedText || text || '')}</p>`
  };
};

export const cleanupExpiredMessages = async (address: string) => {
  const retentionSeconds = await getRetentionSeconds();
  const threshold = new Date(Date.now() - retentionSeconds * 1000).toISOString();
  await storage.ldeleteOlderThanIsoDate(inboxKey(address), threshold);
};

/**
 * Shared inbox logic used by BOTH the internal web UI route (/api/inbox)
 * and the public developer API (/api/v1/inbox).
 */
export const getInboxEmails = async (address: string, forceResync = false) => {
  await cleanupExpiredMessages(address);
  if (forceResync) {
    await storage.del(lastUidKey(address));
    await storage.del(inboxKey(address));
  }

  const existing = await storage.lrange(inboxKey(address), 0, -1);
  const existingSourceIds = new Set(
    (existing || [])
      .map((item) => (item && typeof item === 'object' ? (item as { sourceId?: string }).sourceId : undefined))
      .filter((value): value is string => Boolean(value))
  );

  const imapSettingsRaw = await storage.get(IMAP_SETTINGS_KEY);
  const imapSettings = parseImapSettings(imapSettingsRaw);
  const imapEnabled = isImapSupported() && Boolean(imapSettings?.enabled);
  const retentionSeconds = await getRetentionSeconds();
  const thresholdMs = Date.now() - retentionSeconds * 1000;
  const imapResult = imapEnabled
    ? await (await import('@/lib/imap-fetch')).fetchFromImap(address, existingSourceIds, {
        sinceMs: thresholdMs,
      })
    : {
        emails: [],
        debug: {
          totalUids: 0,
          recipientFiltered: 0,
          duplicateFiltered: 0,
          expiredFiltered: 0,
          returned: 0,
          search: '',
          skipped: isImapSupported() ? 'imap_disabled' : 'cloudflare_webhook_only'
        }
      };
  const imapEmails = imapResult.emails;
  const freshImapEmails = imapEmails.filter((email) => {
    const ts = new Date(email.receivedAt).getTime();
    return Number.isFinite(ts) && ts >= thresholdMs;
  });
  const blocklist = freshImapEmails.length > 0 ? await getBlocklist() : null;
  const allowedImapEmails =
    blocklist && !isAddressBlocked(address, blocklist)
      ? freshImapEmails.filter((email) => !isSenderBlocked(email.from, blocklist))
      : [];
  if (allowedImapEmails.length > 0) {
    const current = await storage.lrange(inboxKey(address), 0, -1);
    const known = new Set(
      (current || [])
        .map((item) => (item && typeof item === 'object' ? (item as { sourceId?: string }).sourceId : undefined))
        .filter((value): value is string => Boolean(value))
    );
    for (const email of allowedImapEmails) {
      if (known.has(email.sourceId)) continue;
      await storage.lpush(inboxKey(address), email);
      known.add(email.sourceId);
    }
    await storage.expire(inboxKey(address), retentionSeconds);
  }

  const emails = await storage.lrange(inboxKey(address), 0, -1);
  const normalizedEmails = (emails || []).map(normalizeEmailPayload);
  return { emails: normalizedEmails, imapDebug: imapResult.debug };
};

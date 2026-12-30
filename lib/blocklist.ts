import { storage } from '@/lib/storage';
import { BLOCKLIST_SETTINGS_KEY } from '@/lib/admin-auth';

export type Blocklist = {
  senders: string[];
  addresses: string[];
};

const normalizeRules = (value: unknown): string[] =>
  Array.isArray(value)
    ? [
        ...new Set(
          value
            .filter((item): item is string => typeof item === 'string')
            .map((item) => item.trim().toLowerCase())
            .filter(Boolean)
        ),
      ]
    : [];

export const normalizeBlocklist = (value: unknown): Blocklist => {
  const raw = (value && typeof value === 'object' ? value : {}) as Partial<Blocklist>;
  return {
    senders: normalizeRules(raw.senders),
    addresses: normalizeRules(raw.addresses),
  };
};

export const getBlocklist = async (): Promise<Blocklist> =>
  normalizeBlocklist(await storage.get(BLOCKLIST_SETTINGS_KEY));

const parseSender = (from: string) => {
  const value = from.trim().toLowerCase();
  const match = value.match(/^(.*)<([^<>]*)>$/);
  return match
    ? { name: match[1].replace(/"/g, '').trim(), email: match[2].trim() }
    : { name: value, email: value };
};

const isDomainRule = (rule: string) => /^@?[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(rule);

export const isSenderBlocked = (from: string, { senders }: Blocklist) => {
  const { name, email } = parseSender(from);
  const senderDomain = email.split('@').pop() || '';
  return senders.some((rule) => {
    if (isDomainRule(rule)) {
      const domain = rule.replace(/^@/, '');
      return senderDomain === domain || senderDomain.endsWith(`.${domain}`);
    }
    if (rule.includes('@')) return email === rule;
    return name.includes(rule);
  });
};

export const isAddressBlocked = (address: string, { addresses }: Blocklist) => {
  const value = address.toLowerCase();
  const localPart = value.split('@')[0];
  return addresses.some((rule) =>
    rule.includes('@') ? value === rule : localPart === rule
  );
};

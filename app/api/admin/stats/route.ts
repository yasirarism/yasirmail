import { NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-session';
import { getStoredDomains } from '@/lib/domains';
import { storage } from '@/lib/storage';
import { inboxPattern } from '@/lib/storage-keys';

type InboxStats = {
  inboxCount: number;
  messageCount: number;
  latestReceivedAt: string | null;
};

const emptyStats = (): InboxStats => ({ inboxCount: 0, messageCount: 0, latestReceivedAt: null });

const addInbox = (stats: InboxStats, count: number, latest: string | null) => {
  stats.inboxCount += 1;
  stats.messageCount += count;
  if (latest && (!stats.latestReceivedAt || latest > stats.latestReceivedAt)) {
    stats.latestReceivedAt = latest;
  }
};

export async function GET() {
  if (!(await isAdminRequest())) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  const [inboxes, storedDomains] = await Promise.all([
    storage.listStats(inboxPattern()),
    getStoredDomains(),
  ]);
  const total = emptyStats();
  const byDomain = new Map(storedDomains.map((domain) => [domain, emptyStats()]));

  for (const { key, count, latestReceivedAt } of inboxes) {
    const domain = key.split('@').pop() || '';
    const stats = byDomain.get(domain) || emptyStats();
    byDomain.set(domain, stats);
    addInbox(stats, count, latestReceivedAt);
    addInbox(total, count, latestReceivedAt);
  }

  const domains = [...byDomain]
    .map(([domain, stats]) => ({ domain, ...stats }))
    .sort((a, b) => b.messageCount - a.messageCount || a.domain.localeCompare(b.domain));

  return NextResponse.json({ ...total, domains });
}

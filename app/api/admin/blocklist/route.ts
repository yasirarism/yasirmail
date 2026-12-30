import { NextResponse } from 'next/server';
import { BLOCKLIST_SETTINGS_KEY } from '@/lib/admin-auth';
import { isAdminRequest } from '@/lib/admin-session';
import { getBlocklist, normalizeBlocklist } from '@/lib/blocklist';
import { storage } from '@/lib/storage';

export async function GET() {
  if (!(await isAdminRequest())) {
    return new NextResponse('Unauthorized', { status: 401 });
  }
  return NextResponse.json(await getBlocklist());
}

export async function POST(request: Request) {
  if (!(await isAdminRequest())) {
    return new NextResponse('Unauthorized', { status: 401 });
  }
  const blocklist = normalizeBlocklist(await request.json().catch(() => null));
  await storage.set(BLOCKLIST_SETTINGS_KEY, {
    ...blocklist,
    updatedAt: new Date().toISOString(),
  });
  return NextResponse.json(blocklist);
}

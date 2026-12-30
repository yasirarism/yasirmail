import { NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/admin-session';
import { exportSettings, importSettings, InvalidBackupError } from '@/lib/settings-backup';

export async function GET() {
  if (!(await isAdminRequest())) {
    return new NextResponse('Unauthorized', { status: 401 });
  }
  return NextResponse.json(await exportSettings(), {
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function POST(request: Request) {
  if (!(await isAdminRequest())) {
    return new NextResponse('Unauthorized', { status: 401 });
  }
  try {
    const imported = await importSettings(await request.json().catch(() => null));
    return NextResponse.json({ imported });
  } catch (error) {
    if (error instanceof InvalidBackupError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
}

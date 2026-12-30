import { NextResponse } from 'next/server';
import { apiUnauthorized, authenticateApiRequest } from '@/lib/api-auth';
import { getDomainsWithFallback } from '@/lib/domains';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  if (!(await authenticateApiRequest(req))) return apiUnauthorized();
  return NextResponse.json({ domains: await getDomainsWithFallback() });
}

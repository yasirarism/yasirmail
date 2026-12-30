import { NextResponse } from 'next/server';
import { apiUnauthorized, authenticateApiRequest } from '@/lib/api-auth';
import { getDomainsWithFallback } from '@/lib/domains';
import { randomLocalPart } from '@/lib/random-address';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  if (!(await authenticateApiRequest(req))) return apiUnauthorized();

  const domains = await getDomainsWithFallback();
  const requested = new URL(req.url).searchParams.get('domain')?.trim().toLowerCase();
  if (requested && !domains.includes(requested)) {
    return NextResponse.json({ error: 'Domain not available', domains }, { status: 400 });
  }

  const domain = requested || domains[0];
  return NextResponse.json(
    { address: `${randomLocalPart()}@${domain}`, domain },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

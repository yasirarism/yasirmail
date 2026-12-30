import { NextResponse } from 'next/server';
import { apiUnauthorized, authenticateApiRequest } from '@/lib/api-auth';
import { getInboxEmails } from '@/lib/inbox-service';
import { extractOtp } from '@/lib/otp';

export const dynamic = 'force-dynamic';

type InboxEmail = {
  id?: string;
  from?: string;
  subject?: string;
  text?: string;
  html?: string;
  receivedAt?: string;
};

export async function GET(req: Request) {
  if (!(await authenticateApiRequest(req))) return apiUnauthorized();

  const address = new URL(req.url).searchParams.get('address');
  if (!address) {
    return NextResponse.json({ error: 'Address required' }, { status: 400 });
  }

  const headers = { 'Cache-Control': 'no-store' };
  const { emails } = await getInboxEmails(address);
  for (const email of emails as InboxEmail[]) {
    const otp = extractOtp(email.subject || '', email.text || email.html || '');
    if (otp) {
      return NextResponse.json(
        { otp, emailId: email.id, from: email.from, subject: email.subject, receivedAt: email.receivedAt },
        { headers }
      );
    }
  }
  return NextResponse.json({ otp: null }, { headers });
}

import { cookies } from 'next/headers';
import { ADMIN_SESSION_COOKIE, isAdminSessionValid } from '@/lib/admin-auth';

export const isAdminRequest = async () => {
  const cookieStore = await cookies();
  return isAdminSessionValid(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
};

'use client';

import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export { useAppChrome } from '@/components/site-shell';

type AppShellProps = {
  children: ReactNode;
  contentClassName?: string;
};

export function AppShell({ children, contentClassName = 'max-w-5xl' }: AppShellProps) {
  return (
    <main className="relative flex flex-col" style={{ color: 'var(--text-primary)' }}>
      <section className={cn(contentClassName, 'mx-auto px-4 py-10 w-full')}>
        {children}
      </section>
    </main>
  );
}

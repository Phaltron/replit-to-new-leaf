import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Panel({ children, className, delay = 0, testId }: { children: ReactNode; className?: string; delay?: number; testId?: string }) {
  return (
    <section data-testid={testId} style={{ animationDelay: `${delay}ms` }}
      className={cn('rise relative rounded-2xl border border-card-border bg-card/80 p-5 sm:p-6 backdrop-blur', className)}>
      {children}
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="text-base font-medium text-muted-foreground">{children}</div>;
}

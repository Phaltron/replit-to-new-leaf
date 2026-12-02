import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { copy } from '@/config/copy';
import { signedPct, signedUsd } from '@/domain/format';
import type { Change } from '@/domain/types';
import { cn } from '@/lib/utils';

export function ChangeCell({ minutes, change, collecting, stale }: { minutes: number; change: Change | null; collecting: boolean; stale: boolean }) {
  const dir = change ? Math.sign(change.dollars) : 0;
  const Icon = dir > 0 ? ArrowUpRight : dir < 0 ? ArrowDownRight : Minus;
  return (
    <div data-testid={`card-change-${minutes}m`} className="rounded-xl border border-border bg-background/50 p-4">
      <div className="flex items-center justify-between">
        <span className="text-base text-muted-foreground">{copy.changeLabel(minutes)}</span>
        {change && <span className="flex items-center gap-1 text-sm">{copy.changeDirection(dir)}<Icon aria-hidden="true" className={cn('h-4 w-4', dir > 0 ? 'text-accent' : dir < 0 ? 'text-destructive' : 'text-muted-foreground')} /></span>}
      </div>
      {change ? (
        <>
          <div className={cn('tnum mt-2 font-mono text-xl font-medium', dir > 0 ? 'text-accent' : dir < 0 ? 'text-destructive' : '')}>
            {signedUsd(change.dollars)}
          </div>
          <div className="tnum font-mono text-xs text-muted-foreground">{signedPct(change.percent)}</div>
          {stale && <div className="mt-1 text-xs text-destructive">{copy.staleChange}</div>}
        </>
      ) : (
        <div className="mt-2">
          <div className="h-6 w-24 animate-pulse rounded bg-muted" />
          <div className="mt-1.5 text-xs text-muted-foreground">{collecting ? copy.collecting : copy.unavailable}</div>
        </div>
      )}
    </div>
  );
}

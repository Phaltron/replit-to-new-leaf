import { changeWindows } from '@/config/app';
import { copy } from '@/config/copy';
import { tz, usd } from '@/domain/format';
import type { Changes, MarketState } from '@/domain/types';
import { usePriceFlash } from '@/hooks/use-price-flash';
import { cn } from '@/lib/utils';
import { ChangeCell } from './change-cell';
import { Eyebrow, Panel } from './panel';
import { Sparkline } from './sparkline';

export function PricePanel({ market, now, symbol = 'ETH' }: { market: MarketState & { changes: Changes }; now: number; symbol?: string }) {
  const { price, lastUpdate, status, historyError, points, changes } = market;
  const isLive = status === 'live';
  const stale = !isLive && price !== null;
  const { flashKey, tick } = usePriceFlash(price);
  const updated = lastUpdate
    ? new Date(lastUpdate).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZoneName: 'short' })
    : null;
  const ageSec = lastUpdate ? Math.max(0, Math.floor((now - lastUpdate) / 1000)) : null;
  return (
    <Panel testId="panel-price" delay={60} className={cn(stale && 'border-destructive/40')}>
      <div className="flex items-start justify-between gap-3">
        <Eyebrow>{copy.priceTitle.replace('ETH', symbol)}</Eyebrow>
        {stale && (
          <span data-testid="badge-stale" className="rounded-md bg-destructive/15 px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-widest text-destructive">
            {copy.staleBadge}
          </span>
        )}
      </div>
      {price === null ? (
        <div className="mt-4">
          <div className="h-14 w-64 max-w-full animate-pulse rounded-lg bg-muted" />
          <p className="mt-3 text-sm text-muted-foreground">{status === 'error' ? copy.noPrice : copy.waiting}</p>
        </div>
      ) : (
        <div className="relative mt-3">
          <span key={flashKey} className={cn('flash pointer-events-none absolute -inset-2 rounded-xl', tick > 0 ? 'bg-accent/10' : tick < 0 ? 'bg-destructive/10' : '')} />
          <div data-testid="text-price"
            className={cn('tnum relative break-words font-mono text-[clamp(1.5rem,8vw,3.75rem)] font-medium tracking-tight', stale && 'text-muted-foreground line-through decoration-destructive/60 decoration-2')}>
            {usd(price)}
          </div>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-muted-foreground">
        <time data-testid="text-last-update" dateTime={lastUpdate ? new Date(lastUpdate).toISOString() : undefined}
          title={lastUpdate ? copy.exchangeTitle(new Date(lastUpdate).toISOString()) : undefined}>
          {copy.exchangeTime} {lastUpdate ? new Date(lastUpdate).toLocaleDateString() : ''} {updated ?? '--'} {updated && <span className="opacity-70">({tz})</span>}
        </time>
        {ageSec !== null && <span>{copy.age(ageSec)}</span>}
      </div>
      <Sparkline points={points} stale={!isLive} />
      {points.length >= 2 && (
        <p className="mt-1 font-mono text-[10px] text-muted-foreground">{copy.observations(points.length)}</p>
      )}
      <p className="mt-5 text-sm text-muted-foreground">{copy.changesShort}</p>
      <div className="mt-3 grid grid-cols-1 gap-3">
        {changeWindows.map(minutes => <ChangeCell key={minutes} minutes={minutes} change={changes[minutes]} collecting={!historyError} stale={!isLive} />)}
      </div>
    </Panel>
  );
}

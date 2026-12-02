import { AlertTriangle, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { estimateHorizonMin, estimateNext } from '@/domain/estimate';
import { usd } from '@/domain/format';
import type { MarketPoint } from '@/domain/types';
import { cn } from '@/lib/utils';
import { Eyebrow, Panel } from './panel';

export function EstimatePanel({ points, price, strike, stale }: { points: MarketPoint[]; price: number | null; strike: number | null; stale: boolean }) {
  const est = estimateNext(points, price, strike);
  const Icon = est?.direction === 'up' ? TrendingUp : est?.direction === 'down' ? TrendingDown : Minus;
  const tone = est?.direction === 'up' ? 'text-accent' : est?.direction === 'down' ? 'text-destructive' : 'text-muted-foreground';
  const word = est?.direction === 'up' ? 'more UP' : est?.direction === 'down' ? 'more DOWN' : 'mostly FLAT';
  return (
    <Panel testId="panel-estimate" delay={220}>
      <Eyebrow>Next {estimateHorizonMin} minutes (est.)</Eyebrow>
      {est === null ? (
        <p className="mt-3 text-sm text-muted-foreground">Studying the live chart… an estimate appears once enough price points arrive.</p>
      ) : (
        <>
          <div className={cn('mt-3 flex items-center gap-3 text-2xl font-semibold', stale ? 'text-muted-foreground' : tone)}>
            <Icon className="size-7 shrink-0" aria-hidden />
            <span>Leaning {word}</span>
          </div>
          <p className="mt-2 text-base">
            Separate from the last {estimateHorizonMin} minutes, the chart suggests ETH could be around{' '}
            <span className="tnum font-mono font-medium">{usd(est.projected)}</span> in {estimateHorizonMin} minutes
            (rough range <span className="tnum font-mono">{usd(est.low)}</span> – <span className="tnum font-mono">{usd(est.high)}</span>).
            Confidence: <span className="font-medium">{est.confidence}</span>.
          </p>
          {est.aboveStrike !== null && (
            <div className="mt-4 rounded-xl border border-card-border bg-muted/40 p-4">
              <div className="text-sm text-muted-foreground">Estimated bet vs your strike {strike !== null && usd(strike)}</div>
              <div className={cn('mt-1 text-xl font-semibold', est.lean === 'YES' ? 'text-accent' : est.lean === 'NO' ? 'text-destructive' : 'text-muted-foreground')}>
                {est.lean === null ? 'No clear lean — consider skipping' : `Leans ${est.lean}`}
              </div>
              <div className="tnum mt-1 text-sm text-muted-foreground">
                Estimated chance above strike: {Math.round(est.aboveStrike * 100)}%
              </div>
            </div>
          )}
          {strike === null && <p className="mt-3 text-sm text-muted-foreground">Enter a strike price below to get a YES / NO lean.</p>}
        </>
      )}
      <p className="mt-4 flex gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm">
        <AlertTriangle className="size-5 shrink-0 text-destructive" aria-hidden />
        <span>Estimate only — not guaranteed and not financial advice. It is a simple guess from recent price movement; crypto can move against it at any moment. Only bet what you can afford to lose.</span>
      </p>
    </Panel>
  );
}

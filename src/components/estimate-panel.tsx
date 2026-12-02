import { AlertTriangle } from 'lucide-react';
import { useMemo } from 'react';
import { averagingStatus, cashoutAdvice, entryAdvice, estimateNext } from '@/domain/estimate';
import { usd } from '@/domain/format';
import type { MarketPoint } from '@/domain/types';
import { cn } from '@/lib/utils';
import { Eyebrow, Panel } from './panel';

const cents = (value: number | null) => value === null ? '—' : `${(value * 100).toFixed(2)}¢`;
const dollars = (value: number | null) => value === null ? '—' : usd(value);
const probabilityLabel = (value: number | null) => value === null ? '—' : value < 0.0001 ? '<0.01%' : value > 0.9999 ? '>99.99%' : `${(value * 100).toFixed(2)}%`;

type Props = {
  points: MarketPoint[]; price: number | null; strike: number | null;
  yes: number | null; no: number | null; yesBid: number | null; noBid: number | null;
  contracts: number | null; secondsToClose: number; stale: boolean; closeConfirmed: boolean; symbol?: string;
};

export function EstimatePanel({ points, price, strike, yes, no, yesBid, noBid, contracts, secondsToClose, stale, closeConfirmed, symbol = 'ETH' }: Props) {
  const est = useMemo(() => estimateNext(points, price, strike, secondsToClose), [points, price, strike, secondsToClose]);
  const reliable = !stale && closeConfirmed && est?.ready === true && !est.tooClose && contracts !== null;
  const warning = averagingStatus(secondsToClose);
  const sides = [
    { side: 'YES', probability: est?.aboveStrike ?? null, ask: yes, bid: yesBid },
    { side: 'NO', probability: est?.aboveStrike == null ? null : 1 - est.aboveStrike, ask: no, bid: noBid },
  ];
  return (
    <Panel testId="panel-estimate" delay={220}>
      <Eyebrow>{symbol} · At contract close (est.)</Eyebrow>
      {warning && <p role="alert" className="mt-3 flex gap-2 border-l-2 border-destructive pl-3 text-sm text-destructive">
        <AlertTriangle className="size-5 shrink-0" aria-hidden />
        <span>Under 90 seconds remain. {warning === 'started' ? 'The 60-second averaging window has started.' : 'The 60-second averaging window is approaching.'} Settlement averages can differ from the spot estimate.</span>
      </p>}
      <div className="mt-4 grid grid-cols-2 gap-4">
        {sides.map(({ side, probability }) => <div key={side}>
          <div className="text-sm text-muted-foreground">P({side === 'YES' ? 'Yes' : 'No'})</div>
          <div data-testid={`probability-${side.toLowerCase()}`} className={cn('tnum mt-1 font-mono text-3xl font-semibold', side === 'YES' ? 'text-accent' : 'text-primary')}>{probabilityLabel(probability)}</div>
        </div>)}
      </div>
      {est ? <>
        <div className="tnum mt-4 text-sm">
          Zero-drift center <span className="font-mono">{usd(est.projected)}</span> · ± <span className="font-mono">{usd(est.band)}</span>
          <div className="mt-1 text-muted-foreground">Scale band: {usd(est.low)} – {usd(est.high)} · not a guaranteed range</div>
        </div>
        <p className="tnum mt-2 text-xs text-muted-foreground">σ / √second · 5m {(est.sigma5 * 100).toFixed(5)}% · 15m {(est.sigma15 * 100).toFixed(5)}% · larger σ used · Student-t, df 4</p>
        {est.tooClose && <p className="mt-3 font-semibold text-destructive">Too close to call</p>}
        {!est.ready && <p className="mt-3 text-sm text-muted-foreground">Volatility warming up · {Math.floor(est.samples / 60)} / 15 minutes. No edge until both windows are complete.</p>}
      </> : <p className="mt-4 text-sm text-muted-foreground">{secondsToClose <= 0 ? 'Contract closed — no edge.' : 'Collecting one-second live prices · probability needs at least 60 seconds.'}</p>}
      {strike === null && <p className="mt-2 text-sm text-muted-foreground">Strike price unavailable — no edge.</p>}
      {stale && <p className="mt-2 text-sm text-destructive">Live feed unavailable or stale — no edge.</p>}
      {!closeConfirmed && <p className="mt-2 text-sm text-muted-foreground">Contract close not confirmed — no edge.</p>}

      <div className="mt-5 grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
        {sides.map(({ side, probability, ask, bid }) => {
          const askDollars = ask === null ? null : ask / 100;
          const bidDollars = bid === null ? null : bid / 100;
          const sideReliable = reliable && (askDollars === null || bidDollars === null || bidDollars <= askDollars);
          const entry = entryAdvice(probability, askDollars, bidDollars, contracts ?? 0, sideReliable);
          const exit = cashoutAdvice(probability, bidDollars, contracts ?? 0, sideReliable);
          return <section key={side} data-testid={`decision-${side.toLowerCase()}`} className="min-w-0">
            <h3 className="font-semibold">{side}</h3>
            <div className={cn('mt-2 text-xl font-semibold', entry.action === 'BUY' ? 'text-accent' : 'text-muted-foreground')}>{entry.action}{entry.action === 'BUY' ? ` ${side}` : ''}</div>
            <dl className="tnum mt-2 space-y-1 text-sm">
              <div className="flex flex-wrap justify-between gap-x-3"><dt className="text-muted-foreground">Net EV / contract</dt><dd>{cents(entry.netEV)}</dd></div>
              <div className="flex flex-wrap justify-between gap-x-3"><dt className="text-muted-foreground">Entry cost / contract</dt><dd>{cents(entry.cost)}</dd></div>
              <div className="flex flex-wrap justify-between gap-x-3"><dt className="text-muted-foreground">Ask − bid spread</dt><dd>{cents(entry.spread)}</dd></div>
              <div className="flex flex-wrap justify-between gap-x-3"><dt className="text-muted-foreground">Entry order fee</dt><dd>{dollars(entry.entryFee)}</dd></div>
            </dl>
            <div className="mt-4 border-t border-border pt-3" data-testid={`cashout-${side.toLowerCase()}`}>
              <p className="mb-1 text-xs text-muted-foreground">If holding {side}</p>
              <div className={cn('font-semibold', exit.action === 'CASH OUT' ? 'text-primary' : 'text-muted-foreground')}>{exit.action}</div>
              <div className="tnum mt-2 grid grid-cols-2 gap-2 text-sm">
                <div><p className="text-xs text-muted-foreground">HOLD EV / contract</p><p className="mt-1">{cents(exit.holdEV)}</p></div>
                <div><p className="text-xs text-muted-foreground">CASH OUT / contract</p><p className="mt-1">{cents(exit.cashout)}</p></div>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Sale order fee {dollars(exit.saleFee)}</p>
            </div>
          </section>;
        })}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Dollar-ceiling fee: ceil(0.07 × contracts × price × (1 − price)). A single contract priced between 0¢ and 100¢ incurs a $1 fee per order.</p>
      <p className="mt-4 flex gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm">
        <AlertTriangle className="size-5 shrink-0 text-destructive" aria-hidden />
        <span>Estimate only — not guaranteed and not financial advice. Crypto can move against this estimate. Only bet what you can afford to lose.</span>
      </p>
    </Panel>
  );
}
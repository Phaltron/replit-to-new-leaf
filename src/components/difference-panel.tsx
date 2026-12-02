import { copy } from '@/config/copy';
import { signedUsd, usd } from '@/domain/format';
import { cn } from '@/lib/utils';
import { Eyebrow, Panel } from './panel';

export function DifferencePanel({ price, strike, stale }: { price: number | null; strike: number | null; stale: boolean }) {
  const diff = price !== null && strike !== null ? price - strike : null;
  return (
    <Panel testId="panel-difference" delay={180}>
      <Eyebrow>{copy.differenceTitle}</Eyebrow>
      {diff === null ? (
        <p data-testid="text-difference-empty" className="mt-3 text-sm text-muted-foreground">
          {strike === null ? copy.enterStrike : copy.waitingSpot}
        </p>
      ) : (
        <>
          <div data-testid="text-difference" className={cn('tnum mt-3 font-mono text-3xl font-medium', stale ? 'text-muted-foreground' : diff > 0 ? 'text-accent' : diff < 0 ? 'text-destructive' : '')}>
            {signedUsd(diff)}
          </div>
          <p data-testid="text-difference-direction" className="mt-1 text-sm">
            {stale ? copy.lastKnown : copy.spotIs}
            {diff > 0 ? copy.above : diff < 0 ? copy.below : copy.at}{copy.strikeOf}{usd(strike!)}
            {stale && <span className="text-destructive">{copy.staleSuffix}</span>}
          </p>
        </>
      )}
    </Panel>
  );
}

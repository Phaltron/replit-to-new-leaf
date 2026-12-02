import { Clock } from 'lucide-react';
import { copy } from '@/config/copy';
import { planLogicCopy } from '@/config/plan';
import { tz } from '@/domain/format';
import { countdown } from '@/domain/time';
import { Eyebrow, Panel } from './panel';

export function CountdownPanel({ openRaw, expRaw, expirationAt, now }: { openRaw: string; expRaw: string; expirationAt: number | null; now: number }) {
  const { nextQuarter, expiry, hasExpiry, expired, remaining, mm, ss, progress } = countdown(openRaw, now, expirationAt);
  return (
    <Panel testId="panel-countdown" delay={120}>
      <div className="flex items-center justify-between">
        <Eyebrow>{hasExpiry ? copy.enteredExpiration : copy.quarterHour}</Eyebrow>
        <Clock aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />
      </div>
      <div data-testid="text-countdown" className="tnum mt-3 font-mono text-4xl font-medium text-primary">
        {expired ? copy.expired : `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`}
      </div>
      {progress !== null && (
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full origin-left bg-primary transition-transform duration-300" style={{ transform: `scaleX(${progress})` }} />
        </div>
      )}
      {expiry !== null ? (
        <>
          <p className="mt-3 text-xs text-muted-foreground">
            {copy.until} {new Date(expiry).toLocaleString(undefined, { hour: '2-digit', minute: '2-digit', year: 'numeric', month: 'short', day: 'numeric' })} {copy.deviceClock} ({tz}).
            {' '}{copy.expirationIntro}<span className="text-foreground">{copy.typed}</span>{copy.expirationEnd}
          </p>
          {!expired && remaining > 60 * 60_000 && (
            <p className="mt-2 text-xs text-destructive">{copy.distantExpiration}</p>
          )}
        </>
      ) : (
        <p className="mt-3 text-xs text-muted-foreground">
          {copy.until} {new Date(nextQuarter).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })} {copy.deviceClock}.
          {' '}{copy.quarterIntro}<span className="text-foreground">{copy.notVerified}</span>{copy.enterExpiration}
        </p>
      )}
      {expRaw && expirationAt === null && <p role="alert" className="mt-3 text-sm text-destructive">{planLogicCopy.legacyExpiry}</p>}
    </Panel>
  );
}

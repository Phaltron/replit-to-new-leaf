import type { MarketPoint } from './types';

export const estimateHorizonMin = 15;
const lookbackMs = 30 * 60_000;

export interface Estimate {
  direction: 'up' | 'down' | 'flat';
  projected: number;
  low: number;
  high: number;
  /** Chance (0-1) the price ends above the strike, when a strike is given. */
  aboveStrike: number | null;
  lean: 'YES' | 'NO' | null;
  confidence: 'low' | 'medium';
}

function normalCdf(z: number) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp(-z * z / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

/** Rough trend + volatility projection. A guess, never a prediction. */
export function estimateNext(points: MarketPoint[], price: number | null, strike: number | null): Estimate | null {
  if (price === null || points.length < 10) return null;
  const end = points[points.length - 1]!.time;
  const recent = points.filter(p => p.time >= end - lookbackMs);
  if (recent.length < 10) return null;
  // Linear regression of price vs minutes.
  const xs = recent.map(p => (p.time - end) / 60_000);
  const ys = recent.map(p => p.price);
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  let sxy = 0, sxx = 0;
  xs.forEach((x, i) => { sxy += (x - mx) * (ys[i]! - my); sxx += (x - mx) ** 2; });
  const slope = sxx === 0 ? 0 : sxy / sxx; // $ per minute
  // Volatility from residuals, per sqrt(minute) approx.
  const resid = ys.map((y, i) => y - (my + slope * (xs[i]! - mx)));
  const sd = Math.sqrt(resid.reduce((a, r) => a + r * r, 0) / resid.length) || price * 0.0005;
  const spread = sd * Math.sqrt(estimateHorizonMin / 5);
  // Dampen trend: momentum rarely persists fully.
  const drift = slope * estimateHorizonMin * 0.5;
  const projected = price + drift;
  const direction = Math.abs(drift) < spread * 0.15 ? 'flat' : drift > 0 ? 'up' : 'down';
  const aboveStrike = strike === null ? null : normalCdf((projected - strike) / spread);
  const lean = aboveStrike === null ? null : aboveStrike >= 0.55 ? 'YES' : aboveStrike <= 0.45 ? 'NO' : null;
  const confidence = direction !== 'flat' && Math.abs(drift) > spread * 0.5 ? 'medium' : 'low';
  return { direction, projected, low: projected - spread, high: projected + spread, aboveStrike, lean, confidence };
}

export interface CashoutAdvice {
  action: 'CASH OUT' | 'HOLD';
  side: 'YES' | 'NO';
  /** Estimated fair value of the side, in percent (cents). Best cash-out target. */
  target: number;
  /** Current quoted price of the side in cents, when typed in. */
  quote: number | null;
}

/** Compare the estimated chance for the leaning side with its current price. */
export function cashoutAdvice(est: Estimate, yesCents: number | null, noCents: number | null): CashoutAdvice | null {
  if (est.aboveStrike === null) return null;
  const side = est.lean ?? (est.aboveStrike >= 0.5 ? 'YES' : 'NO');
  const target = Math.round((side === 'YES' ? est.aboveStrike : 1 - est.aboveStrike) * 100);
  const quote = side === 'YES' ? yesCents : noCents;
  const action = est.lean === null || (quote !== null && quote >= target) ? 'CASH OUT' : 'HOLD';
  return { action, side, target, quote };
}

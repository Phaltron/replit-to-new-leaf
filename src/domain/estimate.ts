import statistics from 'jstat';
import type { MarketPoint } from './types';

export interface Estimate {
  projected: number;
  low: number;
  high: number;
  band: number;
  sigma5: number;
  sigma15: number;
  sigma: number;
  aboveStrike: number | null;
  tooClose: boolean;
  ready: boolean;
  samples: number;
}

export const studentTCdf = (z: number) => statistics.jStat.studentt.cdf(z, 4);

/** Zero-mean squared arithmetic returns; EWMA span is measured in seconds. */
export function ewmaSigma(returns: number[], span: number): number | null {
  if (returns.length === 0 || returns.some(r => !Number.isFinite(r))) return null;
  const alpha = 2 / (span + 1);
  let variance = 0;
  let weight = 0;
  for (const r of returns.slice(-span)) {
    variance = (1 - alpha) * variance + alpha * r * r;
    weight = (1 - alpha) * weight + alpha;
  }
  return Math.sqrt(variance / weight);
}

/** Only consecutive one-second live observations, never minute candle interpolation. */
export function estimateNext(points: MarketPoint[], spot: number | null, strike: number | null, secondsToClose: number): Estimate | null {
  if (spot === null || !Number.isFinite(spot) || spot <= 0 || !Number.isFinite(secondsToClose) || secondsToClose <= 0) return null;
  const end = points.at(-1);
  if (!end) return null;
  const recent = points.filter(p => p.time >= end.time - 900_000);
  const returns: number[] = [];
  for (let i = 1; i < recent.length; i++) {
    const previous = recent[i - 1];
    const current = recent[i];
    if (!previous || !current) continue;
    // A gap invalidates earlier observations: missing data must not look like calm trading.
    if (current.time - previous.time !== 1000 || previous.price <= 0 || current.price <= 0 || !Number.isFinite(previous.price) || !Number.isFinite(current.price)) {
      returns.length = 0;
      continue;
    }
    returns.push((current.price - previous.price) / previous.price);
  }
  if (returns.length < 60) return null;
  const sigma5 = ewmaSigma(returns, 300);
  const sigma15 = ewmaSigma(returns, 900);
  if (sigma5 === null || sigma15 === null) return null;
  // Conservative combination: do not hide a recent volatility spike with the slower window.
  const sigma = Math.max(sigma5, sigma15);
  const band = spot * sigma * Math.sqrt(secondsToClose);
  const difference = strike === null ? null : spot - strike;
  const aboveStrike = difference === null ? null : band > 0
    ? studentTCdf(difference / band)
    : difference === 0 ? 0.5 : difference > 0 ? 1 : 0;
  return { projected: spot, low: spot - band, high: spot + band, band, sigma5, sigma15, sigma,
    aboveStrike, tooClose: difference !== null && Math.abs(difference) < 0.3 * band,
    ready: returns.length >= 900 && sigma > 0, samples: returns.length };
}

/** Literal requested dollar ceiling, NOT rounding up to the nearest cent. */
export function fee(contracts: number, p: number): number {
  if (!Number.isInteger(contracts) || contracts < 1 || !Number.isFinite(p) || p < 0 || p > 1) return NaN;
  return Math.ceil(0.07 * contracts * p * (1 - p));
}

const validQuote = (p: number | null): p is number => p !== null && Number.isFinite(p) && p >= 0 && p <= 1;

export function entryAdvice(probability: number | null, ask: number | null, bid: number | null, contracts: number, reliable = true) {
  const entryFee = validQuote(ask) ? fee(contracts, ask) : NaN;
  const valid = probability !== null && Number.isFinite(probability) && probability >= 0 && probability <= 1 && validQuote(ask) && Number.isFinite(entryFee);
  const cost = validQuote(ask) && Number.isFinite(entryFee) ? ask + entryFee / contracts : null;
  const netEV = valid && cost !== null ? probability - cost : null;
  const spread = validQuote(ask) && validQuote(bid) ? ask - bid : null;
  const buy = reliable && netEV !== null && netEV >= 0.03 - 1e-12 && spread !== null && spread >= 0 && spread <= 0.03 + 1e-12;
  return { action: buy ? 'BUY' as const : 'SKIP' as const, netEV, cost, entryFee: Number.isFinite(entryFee) ? entryFee : null, spread };
}

export function cashoutAdvice(probability: number | null, bid: number | null, contracts: number, reliable = true) {
  const saleFee = validQuote(bid) ? fee(contracts, bid) : NaN;
  const cashout = validQuote(bid) && Number.isFinite(saleFee) ? bid - saleFee / contracts : null;
  const valid = probability !== null && Number.isFinite(probability) && probability >= 0 && probability <= 1;
  const action = !reliable || !valid || cashout === null ? 'no edge' as const
    : cashout >= probability - 0.01 - 1e-12 ? 'CASH OUT' as const : 'HOLD' as const;
  return { action, holdEV: valid ? probability : null, cashout, saleFee: Number.isFinite(saleFee) ? saleFee : null };
}

export function averagingStatus(seconds: number) {
  return seconds > 0 && seconds < 90 ? seconds <= 60 ? 'started' : 'approaching' : null;
}
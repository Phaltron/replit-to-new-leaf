import { changeWindows, providerConfig } from '../config/app';
import type { Changes, MarketPoint } from './types';

export function mergePoints(existing: MarketPoint[], incoming: MarketPoint[], now: number) {
  const cutoff = now - providerConfig.retainMs;
  const points = new Map(existing.filter(p => p.time >= cutoff).map(p => [p.time, p]));
  for (const point of incoming) {
    if (point.time >= cutoff && point.time <= now + providerConfig.futureToleranceMs) points.set(point.time, point);
  }
  return [...points.values()].sort((a, b) => a.time - b.time);
}

export function calculateChanges(price: number | null, lastUpdate: number | null, points: MarketPoint[]): Changes {
  const result: Changes = { 1: null, 5: null, 15: null };
  if (price === null || lastUpdate === null) return result;
  for (const minutes of changeWindows) {
    const target = lastUpdate - minutes * 60_000;
    const reference = [...points].reverse().find(p => p.time <= target);
    if (!reference || target - reference.time > 75_000) continue;
    const dollars = price - reference.price;
    result[minutes] = { dollars, percent: dollars / reference.price * 100 };
  }
  return result;
}

export function sparklinePath(points: MarketPoint[]) {
  if (points.length < 2) return null;
  const prices = points.map(p => p.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const t0 = points[0]!.time;
  const t1 = points[points.length - 1]!.time;
  const span = max - min || 1;
  const tspan = t1 - t0 || 1;
  return points.map((p, i) =>
    `${i ? 'L' : 'M'}${(((p.time - t0) / tspan) * 600).toFixed(1)},${(4 + (1 - (p.price - min) / span) * 72).toFixed(1)}`,
  ).join(' ');
}

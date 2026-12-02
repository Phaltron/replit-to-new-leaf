import { expect, test } from 'vitest';
import { averagingStatus, cashoutAdvice, entryAdvice, estimateNext, ewmaSigma, fee, studentTCdf } from '../domain/estimate';

const series = (count = 901) => Array.from({ length: count }, (_, i) => ({ time: i * 1000, price: 2000 * 1.001 ** i }));

test('Student-t CDF uses df=4, not a normal approximation', () => {
  expect(studentTCdf(0)).toBeCloseTo(0.5, 12);
  expect(studentTCdf(1)).toBeCloseTo(0.81304951685, 9);
  expect(studentTCdf(-1)).toBeCloseTo(0.18695048315, 9);
});
test('5/15-minute EWMA is per sqrt(second) and has zero mean assumption', () => {
  expect(ewmaSigma(Array(900).fill(0.001) as number[], 300)).toBeCloseTo(0.001, 12);
  expect(ewmaSigma(Array(900).fill(0.001) as number[], 900)).toBeCloseTo(0.001, 12);
});
test('EWMA gives greater weight to recent one-second returns', () => {
  expect(ewmaSigma([0, 0, 0.02], 300)).toBeGreaterThan(ewmaSigma([0.02, 0, 0], 300) ?? Infinity);
});
test('zero drift keeps projection at spot and formula uses spot minus strike', () => {
  const points = series();
  const spot = points.at(-1)?.price ?? 0;
  const estimate = estimateNext(points, spot, spot - spot * 0.001 * 10, 100);
  expect(estimate?.projected).toBe(spot);
  expect(estimate?.band).toBeCloseTo(spot * 0.001 * Math.sqrt(100), 8);
  expect(estimate?.aboveStrike).toBeCloseTo(studentTCdf(1), 8);
  expect(estimate?.low).toBeCloseTo(spot - spot * 0.001 * 10, 8);
  expect(estimate?.high).toBeCloseTo(spot + spot * 0.001 * 10, 8);
});
test('time remaining changes band by sqrt(T) and changes probability', () => {
  const points = series();
  const spot = points.at(-1)?.price ?? 0;
  const short = estimateNext(points, spot, spot - 10, 100);
  const long = estimateNext(points, spot, spot - 10, 400);
  expect(long?.band).toBeCloseTo((short?.band ?? 0) * 2, 8);
  expect(short?.aboveStrike).toBeGreaterThan(long?.aboveStrike ?? 1);
});
test('too close to call is strictly less than 0.3 times the scale band', () => {
  const points = series();
  const spot = points.at(-1)?.price ?? 0;
  const base = estimateNext(points, spot, spot, 100);
  const band = base?.band ?? 0;
  expect(estimateNext(points, spot, spot - band * 0.299, 100)?.tooClose).toBe(true);
  expect(estimateNext(points, spot, spot - band * 0.301, 100)?.tooClose).toBe(false);
});
test('minute candles and interrupted live series cannot masquerade as one-second returns', () => {
  expect(estimateNext(series().map(p => ({ ...p, time: p.time * 60 })), 2000, 2000, 100)).toBeNull();
  const points = series();
  expect(estimateNext([...points, { time: 905_000, price: 2001 }], 2001, 2000, 100)).toBeNull();
});
test('actionable readiness requires 900 one-second returns', () => {
  expect(estimateNext(series(900), 2000, 2000, 100)?.ready).toBe(false);
  expect(estimateNext(series(901), 2000, 2000, 100)?.ready).toBe(true);
});
test('closed contracts never generate a new estimate', () => {
  expect(estimateNext(series(), 2000, 2000, 0)).toBeNull();
  expect(estimateNext(series(), 2000, 2000, -1)).toBeNull();
});
test('fee is literally ceil(0.07 * contracts * p * (1-p)) in dollars', () => {
  expect(fee(1, 0.5)).toBe(1);
  expect(fee(100, 0.5)).toBe(2);
  expect(fee(1000, 0.25)).toBe(14);
  expect(fee(1, 0)).toBe(0);
  expect(fee(1, 1)).toBe(0);
});
test('entry cost and net EV include per-order fee divided by contracts', () => {
  expect(entryAdvice(0.7, 0.5, 0.48, 100)).toMatchObject({ entryFee: 2, cost: 0.52 });
  expect(entryAdvice(0.7, 0.5, 0.48, 100).netEV).toBeCloseTo(0.18, 12);
  expect(entryAdvice(0.3, 0.5, 0.48, 100).netEV).toBeCloseTo(-0.22, 12);
});
test('BUY requires net EV of at least 3 cents', () => {
  expect(entryAdvice(0.55, 0.5, 0.48, 100).action).toBe('BUY');
  expect(entryAdvice(0.549, 0.5, 0.48, 100).action).toBe('SKIP');
});
test('BUY requires a typed same-side spread of at most 3 cents', () => {
  expect(entryAdvice(0.8, 0.5, 0.47, 100).action).toBe('BUY');
  expect(entryAdvice(0.8, 0.5, 0.469, 100).action).toBe('SKIP');
});
test('missing quotes, crossed spread, missing probability and uncertainty default to SKIP', () => {
  expect(entryAdvice(0.8, 0.5, null, 100).action).toBe('SKIP');
  expect(entryAdvice(0.8, 0.5, 0.51, 100).action).toBe('SKIP');
  expect(entryAdvice(null, 0.5, 0.48, 100).action).toBe('SKIP');
  expect(entryAdvice(0.8, 0.5, 0.48, 100, false).action).toBe('SKIP');
});
test('cash-out is bid minus sale fee, while hold EV is probability of winning', () => {
  expect(cashoutAdvice(0.7, 0.7, 100)).toMatchObject({ holdEV: 0.7, saleFee: 2 });
  expect(cashoutAdvice(0.7, 0.7, 100).cashout).toBeCloseTo(0.68, 12);
});
test('CASH OUT threshold is hold EV minus exactly 1 cent', () => {
  expect(cashoutAdvice(0.7, 0.71, 100).action).toBe('CASH OUT');
  expect(cashoutAdvice(0.7, 0.709, 100).action).toBe('HOLD');
});
test('uncertain or missing exit inputs never recommend CASH OUT', () => {
  expect(cashoutAdvice(0.5, null, 100).action).toBe('no edge');
  expect(cashoutAdvice(null, 0.9, 100).action).toBe('no edge');
  expect(cashoutAdvice(0.5, 0.9, 100, false).action).toBe('no edge');
  expect(cashoutAdvice(0.5, 0.9, 0).action).toBe('no edge');
});
test('under 90 seconds warns; the 60-second window is only started at 60 seconds', () => {
  expect(averagingStatus(90)).toBeNull();
  expect(averagingStatus(89)).toBe('approaching');
  expect(averagingStatus(60)).toBe('started');
  expect(averagingStatus(59)).toBe('started');
  expect(averagingStatus(0)).toBeNull();
});
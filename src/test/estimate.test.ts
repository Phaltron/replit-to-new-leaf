import { expect, test } from 'vitest';
import { estimateNext } from '../domain/estimate';

const series = (step: number) => Array.from({ length: 30 }, (_, i) => ({ time: i * 60_000, price: 2000 + i * step + (i % 2 ? 0.5 : -0.5) }));

test('rising chart leans up and YES above a strike below price', () => {
  const pts = series(2);
  const e = estimateNext(pts, pts.at(-1)!.price, 2000)!;
  expect(e.direction).toBe('up');
  expect(e.lean).toBe('YES');
});
test('falling chart leans down', () => {
  const pts = series(-2);
  expect(estimateNext(pts, pts.at(-1)!.price, null)!.direction).toBe('down');
});
test('too few points gives no estimate', () => {
  expect(estimateNext(series(1).slice(0, 5), 2000, null)).toBeNull();
});

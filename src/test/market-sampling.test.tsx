import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { useEthMarket } from '../hooks/use-eth-market';
import type { MarketObserver, MarketProvider } from '../providers/market-provider';

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date('2026-12-02T06:00:00Z')); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

function feed() {
  const holder: { observer: MarketObserver | null } = { observer: null };
  const stop = vi.fn();
  const provider: MarketProvider = { start(observer) { holder.observer = observer; return stop; } };
  return { holder, provider, stop };
}

test('minute history is excluded from live one-second estimation samples', () => {
  const { holder, provider } = feed();
  const { result } = renderHook(() => useEthMarket(provider));
  act(() => holder.observer?.history([{ time: Date.now() - 60_000, price: 2000 }]));
  act(() => vi.advanceTimersByTime(1000));
  expect(result.current.points).toHaveLength(1);
  expect(result.current.livePoints).toHaveLength(0);
});

test('multiple trades in a second produce one sample of the latest price', () => {
  const { holder, provider, stop } = feed();
  const { result, unmount } = renderHook(() => useEthMarket(provider));
  act(() => holder.observer?.trade({ time: Date.now(), price: 2000 }));
  act(() => vi.advanceTimersByTime(500));
  act(() => holder.observer?.trade({ time: Date.now(), price: 2001 }));
  act(() => vi.advanceTimersByTime(500));
  expect(result.current.livePoints).toEqual([{ time: Date.now(), price: 2001 }]);
  act(() => vi.advanceTimersByTime(1000));
  expect(result.current.livePoints).toHaveLength(2);
  expect(result.current.livePoints.at(-1)?.price).toBe(2001);
  unmount();
  expect(stop).toHaveBeenCalledOnce();
});

test('stale prices stop sampling after the feed’s 30-second timeout', () => {
  const { holder, provider } = feed();
  const { result } = renderHook(() => useEthMarket(provider));
  act(() => holder.observer?.trade({ time: Date.now(), price: 2000 }));
  act(() => vi.advanceTimersByTime(30_000));
  expect(result.current.livePoints).toHaveLength(30);
  act(() => vi.advanceTimersByTime(10_000));
  expect(result.current.livePoints).toHaveLength(30);
});
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { calculateChanges, mergePoints } from '../domain/market';
import type { MarketPoint, Status } from '../domain/types';
import { coinbaseProvider } from '../providers/coinbase';
import { providerConfig } from '../config/app';
import type { MarketProvider } from '../providers/market-provider';

export function useEthMarket(provider: MarketProvider = coinbaseProvider) {
  const [price, setPrice] = useState<number | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>('connecting');
  const [error, setError] = useState<string | null>(null);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [points, setPoints] = useState<MarketPoint[]>([]);
  const [livePoints, setLivePoints] = useState<MarketPoint[]>([]);
  const [generation, setGeneration] = useState(0);
  const latest = useRef<number | null>(null);
  const latestPrice = useRef<number | null>(null);
  const reconnect = useCallback(() => setGeneration(g => g + 1), []);

  useEffect(() => {
    latest.current = null;
    latestPrice.current = null;
    setLivePoints([]);
    const sampler = setInterval(() => {
      const time = Math.floor(Date.now() / 1000) * 1000;
      const sampledPrice = latestPrice.current;
      if (sampledPrice === null || latest.current === null || Date.now() - latest.current > providerConfig.staleMs) return;
      setLivePoints(current => [...current.filter(p => p.time >= time - 900_000 && p.time < time), { time, price: sampledPrice }]);
    }, 1000);
    const stop = provider.start({
    latestTime: () => latest.current,
    trade: point => {
      latest.current = point.time;
      latestPrice.current = point.price;
      setPrice(point.price);
      setLastUpdate(point.time);
      setPoints(current => mergePoints(
        current.filter(p => Math.floor(p.time / 1000) !== Math.floor(point.time / 1000)),
        [point], Date.now(),
      ));
    },
    history: candles => setPoints(current => mergePoints(candles, current, Date.now())),
    connection: (nextStatus, message) => { setStatus(nextStatus); setError(message); },
    historyError: setHistoryError,
    });
    return () => { clearInterval(sampler); stop(); };
  }, [generation, provider]);

  const changes = useMemo(() => calculateChanges(price, lastUpdate, points), [price, lastUpdate, points]);
  return { price, lastUpdate, status, error, historyError, points, livePoints, changes, reconnect };
}

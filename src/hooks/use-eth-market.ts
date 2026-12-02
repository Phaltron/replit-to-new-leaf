import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { calculateChanges, mergePoints } from '../domain/market';
import type { MarketPoint, Status } from '../domain/types';
import { coinbaseProvider } from '../providers/coinbase';
import type { MarketProvider } from '../providers/market-provider';

export function useEthMarket(provider: MarketProvider = coinbaseProvider) {
  const [price, setPrice] = useState<number | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>('connecting');
  const [error, setError] = useState<string | null>(null);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [points, setPoints] = useState<MarketPoint[]>([]);
  const [generation, setGeneration] = useState(0);
  const latest = useRef<number | null>(null);
  const reconnect = useCallback(() => setGeneration(g => g + 1), []);

  useEffect(() => provider.start({
    latestTime: () => latest.current,
    trade: point => {
      latest.current = point.time;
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
  }), [generation, provider]);

  const changes = useMemo(() => calculateChanges(price, lastUpdate, points), [price, lastUpdate, points]);
  return { price, lastUpdate, status, error, historyError, points, changes, reconnect };
}

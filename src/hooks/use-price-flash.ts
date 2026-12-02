import { useState } from 'react';

export function usePriceFlash(price: number | null) {
  const [flashKey, setFlashKey] = useState(0);
  const [lastPrice, setLastPrice] = useState<number | null>(null);
  const [tick, setTick] = useState<0 | 1 | -1>(0);
  if (price !== lastPrice) {
    if (lastPrice !== null && price !== null) {
      setTick(price > lastPrice ? 1 : price < lastPrice ? -1 : 0);
      setFlashKey(k => k + 1);
    }
    setLastPrice(price);
  }
  return { flashKey, tick };
}

import { asset } from '../config/app';
import { feedCopy } from '../config/copy';
import type { MarketPoint } from '../domain/types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function isArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

// Retain the original numeric coercion (including numeric strings); no casts of JSON.
export function decodeCandles(rows: unknown, now: () => number): MarketPoint[] {
  if (!isArray(rows)) throw new Error(feedCopy.invalidHistory);
  const candles: MarketPoint[] = [];
  for (const row of rows) {
    if (!isArray(row) || row.length < 5) continue;
    const time = (Number(row[0]) + 60) * 1000;
    const close = Number(row[4]);
    if (Number.isFinite(time) && Number.isFinite(close) && close > 0 && time <= now()) {
      candles.push({ time, price: close });
    }
  }
  if (!candles.length) throw new Error(feedCopy.noCandles);
  return candles;
}

type LiveMessage = { type: 'error' } | { type: 'trade'; point: MarketPoint } | null;

export function decodeMessage(raw: unknown): LiveMessage {
  if (typeof raw !== 'string') throw new Error(feedCopy.unreadable);
  const data: unknown = JSON.parse(raw);
  // null caused an unreadable-message failure before the refactor.
  if (data === null) throw new Error(feedCopy.unreadable);
  if (!isRecord(data)) return null;
  if (data['type'] === 'error') return { type: 'error' };
  if (data['type'] !== 'ticker' || data['product_id'] !== asset.productId) return null;
  const price = Number(data['price']);
  // Date.parse previously coerced JSON scalars. Keep that conversion explicit.
  const time = Date.parse(String(data['time']));
  if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(time)) return null;
  return { type: 'trade', point: { time, price } };
}

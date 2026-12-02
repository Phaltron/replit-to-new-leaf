import type { MarketPoint, Status } from '../domain/types';

export interface MarketObserver {
  latestTime(): number | null;
  trade(point: MarketPoint): void;
  history(points: MarketPoint[]): void;
  connection(status: Status, error: string | null): void;
  historyError(error: string | null): void;
}

export interface MarketProvider {
  // Starts the existing feed/history lifecycle; cleanup must stop all its work.
  start(observer: MarketObserver): () => void;
}

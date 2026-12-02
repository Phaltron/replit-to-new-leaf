export interface MarketPoint { time: number; price: number }
export interface Change { dollars: number; percent: number }
export type Status = 'connecting' | 'live' | 'error';
export type Changes = Record<1 | 5 | 15, Change | null>;
export interface ParsedField { value: number | null; error: string | null }
export interface MarketState {
  price: number | null;
  lastUpdate: number | null;
  status: Status;
  error: string | null;
  historyError: string | null;
  points: MarketPoint[];
}

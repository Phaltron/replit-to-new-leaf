export const APP_NAME = 'Up / Down Tracker';
export const assets = {
  ETH: { symbol: 'ETH', productId: 'ETH-USD', currency: 'USD', storagePrefix: 'eth-tracker' },
  BTC: { symbol: 'BTC', productId: 'BTC-USD', currency: 'USD', storagePrefix: 'btc-tracker' },
} as const;
export const asset = assets.ETH;
export type AssetKey = keyof typeof assets;
export const platforms = { kalshi: { name: 'Kalshi' } } as const;
export const platform = platforms.kalshi;
export const providerConfig = {
  name: 'Coinbase',
  candlesUrl: `https://api.exchange.coinbase.com/products/${asset.productId}/candles`,
  socketUrl: 'wss://ws-feed.exchange.coinbase.com',
  channels: ['ticker', 'heartbeat'],
  granularity: '60',
  staleMs: 30_000,
  retainMs: 35 * 60_000,
  futureToleranceMs: 5_000,
  historyTimeoutMs: 12_000,
  historyIntervalMs: 60_000,
  watchdogMs: 1_000,
  retryMaxMs: 30_000,
} as const;
// Existing keys must not change: they contain the user's saved inputs.
export const storageKeys = {
  strike: 'eth-tracker:strike', yes: 'eth-tracker:yes', no: 'eth-tracker:no',
  open: 'eth-tracker:open', exp: 'eth-tracker:exp',
} as const;
export const changeWindows = [1, 5, 15] as const;
export const metadata = {
  description: `Live ${providerConfig.name} ${asset.productId} spot price next to your manually entered ${platform.name} quotes, with strike difference, recent price changes and a quarter-hour clock. Not financial advice.`,
};

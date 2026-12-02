import { providerConfig as config } from '../config/app';
import { feedCopy } from '../config/copy';
import { decodeCandles, decodeMessage } from './coinbase-codec';
import type { MarketObserver, MarketProvider } from './market-provider';

function start(productId: string, observer: MarketObserver) {
  let disposed = false;
  let socket: WebSocket | null = null;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let attempts = 0;
  let connectedAt = Date.now();
  let failed = false;
  let historyBusy = false;
  const abort = new AbortController();
  const reconnecting = () => observer.connection(
    observer.latestTime() ? 'error' : 'connecting',
    observer.latestTime() ? feedCopy.reconnecting : null,
  );
  reconnecting();

  function closeSocket() {
    const old = socket;
    socket = null;
    if (!old) return;
    old.onopen = null;
    old.onmessage = null;
    old.onerror = null;
    old.onclose = null;
    old.close();
  }

  async function loadHistory() {
    if (historyBusy || disposed) return;
    historyBusy = true;
    try {
      const end = new Date();
      const start = new Date(end.getTime() - config.retainMs);
      const query = new URLSearchParams({
        granularity: config.granularity, start: start.toISOString(), end: end.toISOString(),
      });
      const response = await fetch(`https://api.exchange.coinbase.com/products/${productId}/candles?${query}`, {
        cache: 'no-store',
        signal: AbortSignal.any([abort.signal, AbortSignal.timeout(config.historyTimeoutMs)]),
      });
      if (!response.ok) throw new Error(feedCopy.historyHttp(response.status));
      const rows: unknown = await response.json();
      const candles = decodeCandles(rows, Date.now);
      if (!disposed) {
        observer.history(candles);
        observer.historyError(null);
      }
    } catch (cause) {
      if (!disposed) observer.historyError(
        `${cause instanceof Error ? cause.message : feedCopy.historyUnavailable}${feedCopy.historySuffix}`,
      );
    } finally { historyBusy = false; }
  }

  function scheduleRetry() {
    if (disposed || retry) return;
    retry = setTimeout(() => {
      retry = undefined;
      connect();
    }, Math.min(1000 * 2 ** Math.min(attempts++, 5), config.retryMaxMs));
  }
  function fail(message: string) {
    if (disposed) return;
    failed = true;
    observer.connection('error', message);
    closeSocket();
    scheduleRetry();
  }
  function connect() {
    if (disposed) return;
    closeSocket();
    connectedAt = Date.now();
    failed = false;
    reconnecting();
    try {
      const ws = new WebSocket(config.socketUrl);
      socket = ws;
      ws.onopen = () => {
        if (disposed || socket !== ws) return;
        ws.send(JSON.stringify({
          type: 'subscribe', product_ids: [productId], channels: config.channels,
        }));
        void loadHistory();
      };
      ws.onmessage = (event: MessageEvent<unknown>) => {
        if (disposed || socket !== ws) return;
        try {
          const message = decodeMessage(event.data, productId);
          if (message?.type === 'error') {
            fail(feedCopy.rejected);
            return;
          }
          if (message?.type !== 'trade') return;
          const { time } = message.point;
          if (time > Date.now() + config.futureToleranceMs || Date.now() - time > config.staleMs) return;
          const latest = observer.latestTime();
          if (latest !== null && time < latest) return;
          attempts = 0;
          observer.trade(message.point);
          observer.connection('live', null);
        } catch {
          fail(feedCopy.unreadable);
        }
      };
      ws.onerror = () => {
        if (socket === ws) fail(feedCopy.failed);
      };
      ws.onclose = () => {
        if (socket === ws) fail(feedCopy.disconnected);
      };
    } catch {
      fail(feedCopy.unable);
    }
  }
  connect();
  void loadHistory();
  const historyInterval = setInterval(() => void loadHistory(), config.historyIntervalMs);
  const watchdog = setInterval(() => {
    if (failed) return;
    if (!navigator.onLine) {
      fail(feedCopy.offline);
    } else if (Date.now() - Math.max(connectedAt, observer.latestTime() ?? 0) > config.staleMs) {
      fail(feedCopy.stale);
    }
  }, config.watchdogMs);
  const onOnline = () => {
    if (retry) clearTimeout(retry);
    retry = undefined;
    connect();
  };
  const onOffline = () => fail(feedCopy.offline);
  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);
  return () => {
    disposed = true;
    abort.abort();
    clearInterval(historyInterval);
    clearInterval(watchdog);
    if (retry) clearTimeout(retry);
    closeSocket();
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
  };
}

export function createCoinbaseProvider(productId: string): MarketProvider {
  return { start: observer => start(productId, observer) };
}
export const coinbaseProvider = createCoinbaseProvider('ETH-USD');

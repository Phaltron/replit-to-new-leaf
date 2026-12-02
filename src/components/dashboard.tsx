import { Link } from '@tanstack/react-router';
import { Clock } from 'lucide-react';
import { useMemo } from 'react';
import { DifferencePanel } from '@/components/difference-panel';
import { EstimatePanel } from '@/components/estimate-panel';
import { FeedAlert } from '@/components/feed-header';
import { PricePanel } from '@/components/price-panel';
import { QuotesPanel } from '@/components/quotes-panel';
import { Eyebrow, Panel } from '@/components/panel';
import { assets, providerConfig, type AssetKey } from '@/config/app';
import { theme } from '@/config/theme';
import { countdown } from '@/domain/time';
import { cn } from '@/lib/utils';
import { useEthMarket } from '@/hooks/use-eth-market';
import { useNow } from '@/hooks/use-now';
import { useSavedFields } from '@/hooks/use-saved-fields';
import { createCoinbaseProvider } from '@/providers/coinbase';

const tabs: { key: AssetKey; to: '/' | '/btc' }[] = [{ key: 'ETH', to: '/' }, { key: 'BTC', to: '/btc' }];

export default function Dashboard({ assetKey = 'ETH' }: { assetKey?: AssetKey }) {
  const a = assets[assetKey];
  const provider = useMemo(() => createCoinbaseProvider(a.productId), [a.productId]);
  const market = useEthMarket(provider);
  const now = useNow();
  const fields = useSavedFields(a.storagePrefix);
  const stale = market.status !== 'live' || market.lastUpdate === null || now - market.lastUpdate > providerConfig.staleMs;
  const closeAt = fields.closeAt !== null && Number.isFinite(fields.closeAt) ? fields.closeAt : null;
  const { mm, ss, remaining } = countdown('', now, closeAt);
  const live = market.status === 'live';
  return (
    <div className="relative z-10 min-h-[100dvh] w-full">
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 h-[420px] opacity-60" style={{ background: theme.glow }} />
      <div className="relative mx-auto max-w-3xl px-4 pt-6 pb-28 sm:px-6 sm:pt-10">
        <header className="flex items-center justify-between gap-3">
          <nav className="flex gap-2" aria-label="Coin">
            {tabs.map(t => (
              <Link key={t.key} to={t.to} data-testid={`tab-${t.key.toLowerCase()}`}
                className={cn('rounded-xl border px-5 py-2 font-mono text-lg font-semibold transition-colors',
                  t.key === assetKey ? 'border-primary bg-primary/15 text-foreground' : 'border-border text-muted-foreground hover:text-foreground')}>
                {t.key}
              </Link>
            ))}
          </nav>
          <button onClick={market.reconnect} data-testid="status-connection"
            className={cn('flex items-center gap-2 rounded-full border border-current px-3 py-1 text-xs font-semibold', theme.status[market.status].text)}>
            <span className={cn('size-2 rounded-full bg-current', live && 'animate-pulse')} />
            {live ? 'Live' : market.status === 'connecting' ? 'Connecting…' : 'Reconnect'}
          </button>
        </header>
        <FeedAlert error={market.error} historyError={market.historyError} stale={stale} reconnect={market.reconnect} />
        <div className="mt-6 grid gap-5">
          <PricePanel market={market} now={now} symbol={a.symbol} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Panel testId="panel-countdown" delay={120}>
              <div className="flex items-center justify-between">
                <Eyebrow>{closeAt === null ? 'Next 15-min mark · default' : 'Contract close'}</Eyebrow>
                <Clock aria-hidden className="size-4 text-muted-foreground" />
              </div>
              <div data-testid="text-countdown" className="tnum mt-3 font-mono text-4xl font-medium text-primary">
                {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
              </div>
            </Panel>
            <DifferencePanel price={market.price} strike={fields.strike.value} stale={stale} />
          </div>
          <EstimatePanel points={market.livePoints} price={market.price} strike={fields.strike.value} yes={fields.yes.value} no={fields.no.value}
            yesBid={fields.yesBid.value} noBid={fields.noBid.value} contracts={fields.contracts}
            secondsToClose={remaining / 1000} stale={stale} closeConfirmed={closeAt !== null} symbol={a.symbol} />
        </div>
        <QuotesPanel fields={fields} symbol={a.symbol} />
      </div>
    </div>
  );
}

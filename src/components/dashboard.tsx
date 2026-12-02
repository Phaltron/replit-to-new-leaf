import { CountdownPanel } from '@/components/countdown-panel';
import { DifferencePanel } from '@/components/difference-panel';
import { EstimatePanel } from '@/components/estimate-panel';
import { Explanations } from '@/components/explanations';
import { FeedAlert, FeedHeader } from '@/components/feed-header';
import { PricePanel } from '@/components/price-panel';
import { QuotesPanel } from '@/components/quotes-panel';
import { TradePlanPanel } from '@/components/trade-plan-panel';
import { theme } from '@/config/theme';
import { useEthMarket } from '@/hooks/use-eth-market';
import { useNow } from '@/hooks/use-now';
import { useSavedFields } from '@/hooks/use-saved-fields';

export default function Dashboard() {
  const market = useEthMarket();
  const now = useNow();
  const fields = useSavedFields();
  const stale = market.status !== 'live' && market.price !== null;
  return (
    <div className="relative z-10 min-h-[100dvh] w-full">
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 h-[420px] opacity-60" style={{ background: theme.glow }} />
      <div className="relative mx-auto max-w-3xl px-4 pt-6 pb-28 sm:px-6 sm:pt-10">
        <FeedHeader status={market.status} reconnect={market.reconnect} />
        <FeedAlert error={market.error} historyError={market.historyError} stale={stale} reconnect={market.reconnect} />
        <div className="mt-6 grid gap-5">
          <PricePanel market={market} now={now} />
          <div className="grid gap-5">
            <CountdownPanel openRaw={fields.openRaw} expRaw={fields.expRaw} expirationAt={fields.expirationAt} now={now} />
            <DifferencePanel price={market.price} strike={fields.strike.value} stale={stale} />
          </div>
          <EstimatePanel points={market.points} price={market.price} strike={fields.strike.value} yes={fields.yes.value} no={fields.no.value} stale={stale} />
        </div>
        <QuotesPanel fields={fields} />
        <TradePlanPanel market={market} fields={fields} now={now} />
        <Explanations />
      </div>
    </div>
  );
}

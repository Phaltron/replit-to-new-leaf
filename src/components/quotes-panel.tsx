import { copy } from '@/config/copy';
import type { SavedFields } from '@/hooks/use-saved-fields';
import { QuoteField } from './manual-fields';
import { Eyebrow, Panel } from './panel';

export function QuotesPanel({ fields, symbol = 'ETH' }: { fields: SavedFields; symbol?: string }) {
  const { strikeRaw, setStrike, yesRaw, setYes, noRaw, setNo, strike, yes, no, clear } = fields;
  return (
    <Panel testId="panel-quotes" delay={240} className="mt-5">
      {fields.storageError && <p role="alert" className="mb-4 text-sm text-destructive">{fields.storageError}</p>}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <Eyebrow>{copy.quotesTitle}</Eyebrow>
          <h2 className="mt-1 text-lg font-semibold">Contract & market prices</h2>
        </div>
        <button data-testid="button-clear" onClick={() => { if (window.confirm(copy.clearConfirm)) clear(); }}
          className="rounded-xl border border-border px-4 py-2 text-sm underline-offset-4 transition hover:text-foreground hover:underline">
          {copy.clear}
        </button>
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <QuoteField id="strike" label={copy.strike} unit={copy.strikeUnit} prefix value={strikeRaw} onChange={setStrike} error={strike.error}
          helper={copy.strikeHelper.replace('ETH', symbol)} placeholder={copy.strikePlaceholder} />
        <QuoteField id="contracts" label="Contracts" unit="qty" value={fields.contractsRaw} onChange={fields.setContracts}
          error={fields.contracts === null ? 'Use a positive whole number.' : null} helper="Order size · default 1" placeholder="1" />
        <div className="min-w-0 sm:col-span-2">
          <label htmlFor="contract-close" className="mb-1.5 block text-base font-medium">Contract close · local time</label>
          <input id="contract-close" type="datetime-local" step="1" value={fields.closeRaw} onChange={e => fields.setClose(e.target.value)}
            className="w-full min-w-0 rounded-lg border border-input bg-background px-3 py-3 font-mono text-sm [color-scheme:dark]" />
          <p className="mt-1.5 text-xs text-muted-foreground">{fields.closeRaw ? 'Using your contract close, not the next quarter-hour.' : 'Default: next quarter-hour. Contract close not confirmed — no edge.'}</p>
        </div>
        <QuoteField id="yes" label="YES ask" unit={copy.cents} value={yesRaw} onChange={setYes} error={yes.error}
          helper="Buy price" placeholder={copy.centsPlaceholder} />
        <QuoteField id="yes-bid" label="YES bid" unit={copy.cents} value={fields.yesBidRaw} onChange={fields.setYesBid} error={fields.yesBid.error}
          helper={fields.yesBid.value !== null && yes.value !== null && fields.yesBid.value > yes.value ? 'Crossed quote — no edge.' : 'Sell price'} placeholder={copy.centsPlaceholder} />
        <QuoteField id="no" label="NO ask" unit={copy.cents} value={noRaw} onChange={setNo} error={no.error}
          helper="Buy price" placeholder={copy.centsPlaceholder} />
        <QuoteField id="no-bid" label="NO bid" unit={copy.cents} value={fields.noBidRaw} onChange={fields.setNoBid} error={fields.noBid.error}
          helper={fields.noBid.value !== null && no.value !== null && fields.noBid.value > no.value ? 'Crossed quote — no edge.' : 'Sell price'} placeholder={copy.centsPlaceholder} />
      </div>
      {(yes.value !== null || no.value !== null) && (
        <div data-testid="text-quote-summary" className="mt-5 flex flex-wrap gap-x-6 gap-y-1 rounded-xl border border-border bg-background/50 px-4 py-3 font-mono text-sm">
          {yes.value !== null && <span>{copy.yesSummary(yes.value)}</span>}
          {no.value !== null && <span>{copy.noSummary(no.value)}</span>}
          <span className="text-xs text-muted-foreground">{copy.summaryNote}</span>
        </div>
      )}
    </Panel>
  );
}

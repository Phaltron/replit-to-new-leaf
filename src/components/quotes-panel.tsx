import { copy } from '@/config/copy';
import { planLogicCopy } from '@/config/plan';
import { tz } from '@/domain/format';
import type { SavedFields } from '@/hooks/use-saved-fields';
import { QuoteField, TimeField } from './manual-fields';
import { Eyebrow, Panel } from './panel';

export function QuotesPanel({ fields }: { fields: SavedFields }) {
  const { strikeRaw, setStrike, yesRaw, setYes, noRaw, setNo, openRaw, setOpen, expRaw, setExp, strike, yes, no, clear } = fields;
  return (
    <Panel testId="panel-quotes" delay={240} className="mt-5">
      {fields.storageError && <p role="alert" className="mb-4 text-sm text-destructive">{fields.storageError}</p>}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <Eyebrow>{copy.quotesTitle}</Eyebrow>
          <h2 className="mt-1 text-lg font-semibold">{copy.quotesSubtitle}</h2>
        </div>
        <button data-testid="button-clear" onClick={() => { if (window.confirm(copy.clearConfirm)) clear(); }}
          className="rounded-xl border border-border px-4 py-2 text-sm underline-offset-4 transition hover:text-foreground hover:underline">
          {copy.clear}
        </button>
      </div>
      <div className="mt-5 grid gap-5">
        <QuoteField id="strike" label={copy.strike} unit={copy.strikeUnit} prefix value={strikeRaw} onChange={setStrike} error={strike.error}
          helper={copy.strikeHelper} placeholder={copy.strikePlaceholder} />
        <QuoteField id="yes" label={copy.yes} unit={copy.cents} value={yesRaw} onChange={setYes} error={yes.error}
          helper={copy.yesHelper} placeholder={copy.centsPlaceholder} />
        <QuoteField id="no" label={copy.no} unit={copy.cents} value={noRaw} onChange={setNo} error={no.error}
          helper={copy.noHelper} placeholder={copy.centsPlaceholder} />
      </div>
      <div className="mt-5 grid gap-5">
        <TimeField id="open" label={copy.open} value={openRaw} onChange={setOpen} helper={copy.openHelper(tz)} />
        <TimeField id="exp" label={copy.expiration} value={expRaw} onChange={setExp} helper={copy.expirationHelper(tz)} />
        <p className="text-sm text-muted-foreground">{planLogicCopy.expiredHelp}</p>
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

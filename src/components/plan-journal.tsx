import { planFieldOrder, planFields, planUi, type Outcome } from '@/config/plan-ui';
import type { JournalEntry } from '@/domain/plan-types';
import { isOutcome } from '@/domain/plan-journal';
import { copy } from '@/config/copy';

type Props = {
  entries: JournalEntry[]; counts: Record<Outcome, number>;
  setOutcome: (id: string, outcome: Outcome) => void; storageError: string | null;
};

const showTime = (v: string | number | null) => {
  if (v === null) return planUi.unavailable;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleString();
};
const showNum = (n: number | null) => (n === null ? planUi.unavailable : `$${n.toLocaleString(undefined, { maximumFractionDigits: 2 })}`);

export function PlanJournal({ entries, counts, setOutcome, storageError }: Props) {
  return (
    <section aria-labelledby="plan-journal-title" className="grid gap-3">
      <h3 id="plan-journal-title" className="text-base font-semibold">{planUi.journalTitle}</h3>
      <p className="text-xs text-muted-foreground">{planUi.journalWarning}</p>
      {storageError && (
        <p role="alert" data-testid="text-plan-storage-error" className="rounded-xl border border-destructive px-4 py-3 text-sm">
          <strong>{planUi.storageProblem}</strong> {storageError}
        </p>
      )}
      <div data-testid="text-plan-counts" aria-label={planUi.countsLabel} className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-sm">
        {planUi.outcomes.map(o => <span key={o}>{o}: {counts[o]}</span>)}
      </div>
      {entries.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">{planUi.journalEmpty}</p>
      ) : (
        <ul className="grid gap-3">
          {entries.map(e => (
            <li key={e.id} data-testid={`card-plan-${e.id}`} className="rounded-xl border border-border bg-background/50 p-4">
              <div className="text-xs text-muted-foreground">{planUi.savedAt} <time dateTime={e.time}>{showTime(e.time)}</time></div>
              <p className="mt-1 text-sm font-medium">{e.verdict}</p>
              <label htmlFor={`outcome-${e.id}`} className="mt-3 block text-sm font-medium">{planUi.outcomeLabel}</label>
              <select id={`outcome-${e.id}`} data-testid={`select-outcome-${e.id}`} value={e.outcome}
                onChange={ev => { if (isOutcome(ev.target.value)) setOutcome(e.id, ev.target.value); }}
                className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-3 text-base [color-scheme:dark] focus:border-primary focus:outline-none">
                {planUi.outcomes.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
              <details className="mt-3">
                <summary className="cursor-pointer py-1 text-sm underline underline-offset-4">{planUi.showInputs}</summary>
                <dl className="mt-2 grid gap-1 font-mono text-xs">
                  <Row k={planUi.sideLabel} v={e.draft.side || planUi.blank} />
                  {planFieldOrder.map(k => <Row key={k} k={planFields[k].label} v={e.draft[k] || planUi.blank} />)}
                  <Row k={planUi.context.spot} v={showNum(e.context.spot)} />
                  <Row k={planUi.context.lastUpdate} v={showTime(e.context.lastUpdate)} />
                  <Row k={planUi.context.strike} v={showNum(e.context.strike)} />
                  <Row k={planUi.context.expirationAt} v={showTime(e.context.expirationAt)} />
                  <Row k={copy.strike} v={e.marketInputs.strike || planUi.blank} />
                  <Row k={copy.yes} v={e.marketInputs.yes || planUi.blank} />
                  <Row k={copy.no} v={e.marketInputs.no || planUi.blank} />
                  <Row k={copy.open} v={e.marketInputs.opening || planUi.blank} />
                  <Row k={copy.expiration} v={e.marketInputs.expiration || planUi.blank} />
                  {e.checks.map(check => <Row key={check.id} k={check.label} v={planUi.result[check.result]} />)}
                </dl>
              </details>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-3">
      <dt className="text-muted-foreground">{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}

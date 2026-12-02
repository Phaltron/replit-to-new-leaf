import { planUi, type PlanFieldKey } from '@/config/plan-ui';
import type { useEthMarket } from '@/hooks/use-eth-market';
import type { SavedFields } from '@/hooks/use-saved-fields';
import { useTradePlan } from '@/hooks/use-trade-plan';
import { Eyebrow, Panel } from './panel';
import { PlanInputs } from './plan-inputs';
import { PlanJournal } from './plan-journal';
import { PlanChecks, PlanNumbers } from './plan-results';

type Props = { market: ReturnType<typeof useEthMarket>; fields: SavedFields; now: number };

export function TradePlanPanel({ market, fields, now }: Props) {
  const plan = useTradePlan({ market, fields, now });
  const { draft } = plan;
  const values: Record<PlanFieldKey, string> = {
    entry: draft.entry, target: draft.target, stop: draft.stop, contracts: draft.contracts, fee: draft.fee,
    current: draft.current, minMinutes: draft.minMinutes, bankroll: draft.bankroll, maxShare: draft.maxShare,
  };
  return (
    <Panel testId="panel-trade-plan" delay={300} className="mt-5">
      <Eyebrow>{planUi.eyebrow}</Eyebrow>
      <h2 className="mt-1 text-lg font-semibold">{planUi.title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{planUi.intro}</p>
      <div className="mt-5 grid gap-6">
        <PlanInputs side={draft.side} values={values} errors={plan.parsed.errors}
          setField={plan.setField} />
        <PlanNumbers math={plan.math} />
        <PlanChecks checks={plan.checks} verdict={plan.verdict} warnings={plan.warnings} />
        <div>
          <button type="button" data-testid="button-save-plan" onClick={plan.savePlan}
            className="w-full rounded-xl border border-primary bg-primary/15 px-4 py-3 text-base font-semibold transition-colors hover:bg-primary/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
            {planUi.save}
          </button>
          <p className="mt-1.5 text-xs text-muted-foreground">{planUi.saveHelp}</p>
          <p role="status" aria-live="polite" data-testid="text-plan-save-message" className="mt-1 text-sm">{plan.saveMessage ?? ''}</p>
        </div>
        <PlanJournal entries={plan.journal} counts={plan.counts} setOutcome={plan.setOutcome} storageError={plan.storageError} />
      </div>
    </Panel>
  );
}

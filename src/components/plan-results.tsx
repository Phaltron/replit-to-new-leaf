import { planUi } from '@/config/plan-ui';
import { cn } from '@/lib/utils';
import type { PlanMath, RuleCheck } from '@/domain/plan-types';

const money = (n: number) => `${n < 0 ? '-' : n > 0 && n !== 0 ? '+' : ''}$${Math.abs(n).toFixed(2)}`;
const fmt = (key: keyof PlanMath, n: number | null): string => {
  if (n === null || !Number.isFinite(n)) return planUi.unavailable;
  if (key === 'cost') return `$${n.toFixed(2)}`;
  if (key === 'breakEvenRate') return `${n.toFixed(1)}%`;
  if (key === 'rewardRisk') return `${n.toFixed(2)} : 1`;
  return money(n);
};

export function PlanNumbers({ math }: { math: PlanMath }) {
  const keys = Object.keys(planUi.math) as (keyof PlanMath)[];
  return (
    <section aria-labelledby="plan-numbers-title" className="rounded-xl border border-border bg-background/50 p-4">
      <h3 id="plan-numbers-title" className="text-base font-semibold">{planUi.numbersTitle}</h3>
      <p className="mt-1 text-xs text-muted-foreground">{planUi.numbersNote}</p>
      <dl className="mt-3 divide-y divide-border">
        {keys.map(k => (
          <div key={k} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2.5">
            <dt className="text-sm text-muted-foreground">{planUi.math[k]}</dt>
            <dd data-testid={`text-plan-${k}`} className="tnum font-mono text-base">{fmt(k, math[k])}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-muted-foreground">{planUi.breakEvenNote}</p>
    </section>
  );
}

export function PlanChecks({ checks, verdict, warnings }: { checks: RuleCheck[]; verdict: string; warnings: string[] }) {
  return (
    <section aria-labelledby="plan-rules-title" className="grid gap-3">
      <h3 id="plan-rules-title" className="text-base font-semibold">{planUi.rulesTitle}</h3>
      <ul className="grid gap-2">
        {checks.map(c => (
          <li key={c.id} data-testid={`row-check-${c.id}`} className="rounded-xl border border-border bg-background/50 px-4 py-3">
            <div className="flex items-start justify-between gap-3">
              <span className="text-sm font-medium">{c.label}</span>
              <span className={cn('shrink-0 rounded-md border px-2 py-0.5 font-mono text-xs font-semibold',
                c.result === 'yes' ? 'border-primary/60 text-foreground' : c.result === 'no' ? 'border-destructive/70 text-foreground' : 'border-dashed border-border text-muted-foreground')}>
                {planUi.result[c.result]}
              </span>
            </div>
            {c.detail && <p className="mt-1 text-xs text-muted-foreground">{c.detail}</p>}
          </li>
        ))}
      </ul>
      <div role="status" aria-live="polite" className="rounded-xl border-l-4 border-primary bg-primary/10 px-4 py-3">
        <div className="text-xs text-muted-foreground">{planUi.verdictLabel}</div>
        <p data-testid="text-plan-verdict" className="mt-0.5 text-base font-medium">{verdict}</p>
      </div>
      {warnings.length > 0 && (
        <div className="rounded-xl border border-border px-4 py-3">
          <div className="text-sm font-medium">{planUi.warningsTitle}</div>
          <ul className="mt-1 list-disc pl-5 text-sm text-muted-foreground">
            {warnings.map((w, i) => <li key={i} data-testid={`text-plan-warning-${i}`}>{w}</li>)}
          </ul>
        </div>
      )}
    </section>
  );
}

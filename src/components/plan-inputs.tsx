import { planFieldOrder, planFields, planUi, type PlanFieldKey } from '@/config/plan-ui';
import { cn } from '@/lib/utils';
import { QuoteField } from './manual-fields';

type Props = {
  side: string;
  values: Record<PlanFieldKey, string>;
  errors: Partial<Record<string, string>>;
  setField: (key: PlanFieldKey | 'side', value: string) => void;
};

export function PlanInputs({ side, values, errors, setField }: Props) {
  return (
    <div className="grid gap-5">
      <fieldset aria-describedby="plan-side-help">
        <legend className="mb-1.5 block text-base font-medium">{planUi.sideLabel}</legend>
        <div className="grid grid-cols-2 gap-2" role="radiogroup">
          {planUi.sides.map(s => {
            const active = side === s.value;
            return (
              <button key={s.value} type="button" role="radio" aria-checked={active}
                data-testid={`button-side-${s.value.toLowerCase()}`}
                onClick={() => setField('side', active ? '' : s.value)}
                className={cn('rounded-xl border px-4 py-3 font-mono text-base transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary',
                  active ? 'border-primary bg-primary/15 font-semibold text-foreground' : 'border-input bg-background/70 text-muted-foreground')}>
                {s.label}{active ? planUi.selected : ''}
              </button>
            );
          })}
        </div>
        <p id="plan-side-help" className={cn('mt-1.5 text-xs', errors['side'] ? 'text-destructive' : 'text-muted-foreground')}>
          {errors['side'] ?? planUi.sideHelp}
        </p>
      </fieldset>
      {planFieldOrder.map(key => {
        const f = planFields[key];
        return (
          <QuoteField key={key} id={`plan-${key}`} label={f.label} unit={f.unit} prefix={f.prefix ?? false}
            value={values[key]} onChange={v => setField(key, v)} error={errors[key] ?? null}
            helper={f.helper} placeholder={f.placeholder} />
        );
      })}
    </div>
  );
}

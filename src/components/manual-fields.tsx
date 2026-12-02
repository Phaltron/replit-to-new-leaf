import { cn } from '@/lib/utils';

type FieldProps = {
  id: string; label: string; unit: string; prefix?: boolean; value: string;
  onChange: (v: string) => void; error: string | null; helper: string; placeholder: string;
};

export function QuoteField({ id, label, unit, prefix, value, onChange, error, helper, placeholder }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-base font-medium">
        {label}
      </label>
      <div className={cn(
        'flex items-center rounded-xl border bg-background/70 px-3 transition-colors focus-within:border-primary',
        error ? 'border-destructive' : 'border-input',
      )}>
        {prefix && <span className="font-mono text-muted-foreground">{unit}</span>}
        <input id={id} data-testid={`input-${id}`} inputMode="decimal" autoComplete="off"
          placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)}
          aria-invalid={!!error} aria-describedby={`${id}-help`}
          className="tnum min-w-0 w-full bg-transparent px-1.5 py-3 font-mono text-lg outline-none placeholder:text-muted-foreground" />
        {!prefix && <span className="font-mono text-sm text-muted-foreground">{unit}</span>}
      </div>
      <p id={`${id}-help`} data-testid={`text-${id}-help`} className={cn('mt-1.5 text-xs', error ? 'text-destructive' : 'text-muted-foreground')}>
        {error ?? helper}
      </p>
    </div>
  );
}

export function TimeField({ id, label, value, onChange, helper }: { id: string; label: string; value: string; onChange: (v: string) => void; helper: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-base font-medium">
        {label}
      </label>
      <div className="flex items-center rounded-xl border border-input bg-background/70 px-3 transition-colors focus-within:border-primary">
        <input id={id} data-testid={`input-${id}`} type="time" value={value} onChange={e => onChange(e.target.value)}
          aria-describedby={`${id}-help`}
          className="tnum min-w-0 w-full bg-transparent px-1.5 py-3 font-mono text-lg outline-none [color-scheme:dark]" />
      </div>
      <p id={`${id}-help`} data-testid={`text-${id}-help`} className="mt-1.5 text-xs text-muted-foreground">{helper}</p>
    </div>
  );
}

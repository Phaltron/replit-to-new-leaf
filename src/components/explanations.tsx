import { copy } from '@/config/copy';
import { Eyebrow } from './panel';

export function Explanations() {
  return (
    <>
    <details className="mt-5 rounded-2xl border border-border p-4" data-testid="info-details">
      <summary className="cursor-pointer py-3 font-medium">{copy.infoToggle}</summary>
      <div className="mt-3">
        <Eyebrow>{copy.howTitle}</Eyebrow>
        <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
          {copy.how.map(([label, description]) => <li key={label}><span className="text-foreground">{label}</span>{description}</li>)}
        </ul>
      </div>
      <div className="mt-4 text-sm leading-relaxed text-muted-foreground">
        <Eyebrow>{copy.readTitle}</Eyebrow>
        <p className="mt-3">{copy.advice}</p>
        <p className="mt-2">{copy.settlement}</p>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{copy.changesExplanation}</p>
    </details>
    <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <p className="mx-auto max-w-3xl text-center text-sm font-medium leading-relaxed">{copy.risk}</p>
    </footer>
    </>
  );
}

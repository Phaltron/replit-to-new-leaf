import { AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';
import { APP_NAME } from '@/config/app';
import { copy } from '@/config/copy';
import { theme } from '@/config/theme';
import type { Status } from '@/domain/types';
import { cn } from '@/lib/utils';

function StatusPill({ status }: { status: Status }) {
  const map = theme.status[status];
  const Icon = status === 'live' ? CheckCircle : AlertTriangle;
  return (
    <span role="status" aria-live="polite" aria-atomic="true" data-testid="status-connection"
      className={cn('flex items-center gap-3 rounded-xl border border-current bg-background/60 p-4 text-xl font-semibold', map.text)}>
      <Icon aria-hidden="true" className="h-6 w-6 shrink-0" />
      {copy.status[status]}
    </span>
  );
}

export function FeedHeader({ status, reconnect }: { status: Status; reconnect: () => void }) {
  return (
    <header className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{APP_NAME}</h1>
          <p className="text-sm text-muted-foreground">{copy.source}</p>
        </div>
        <button data-testid="button-reconnect" onClick={reconnect}
          className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm transition hover:border-primary hover:text-foreground">
          <RefreshCw aria-hidden="true" className="h-4 w-4" /> {copy.reconnect}
        </button>
      </div>
      <StatusPill status={status} />
      {status !== 'live' && <p className="text-sm text-muted-foreground">{status === 'connecting' ? copy.connecting : copy.disconnected}</p>}
    </header>
  );
}

export function FeedAlert({ error, historyError, stale, reconnect }: {
  error: string | null; historyError: string | null; stale: boolean; reconnect: () => void;
}) {
  if (!error && !historyError) return null;
  return (
    <div data-testid="alert-error" role="alert" className="rise mt-5 flex flex-wrap items-start gap-3 rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-sm">
      <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
      <div className="min-w-0 flex-1 space-y-1">
        {error && <p><span className="font-medium">{copy.liveProblem}</span> {error}</p>}
        {historyError && <p><span className="font-medium">{copy.historyProblem}</span> {historyError}</p>}
        {stale && <p className="text-muted-foreground">{copy.staleExplanation}</p>}
      </div>
      <button data-testid="button-retry" onClick={reconnect} className="rounded-lg bg-destructive px-3 py-1.5 text-xs font-medium text-destructive-foreground transition active:scale-95">
        {copy.retry}
      </button>
    </div>
  );
}

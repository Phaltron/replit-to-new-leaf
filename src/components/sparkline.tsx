import { useMemo } from 'react';
import { copy } from '@/config/copy';
import { theme } from '@/config/theme';
import { sparklinePath } from '@/domain/market';
import type { MarketPoint } from '@/domain/types';

export function Sparkline({ points, stale }: { points: MarketPoint[]; stale: boolean }) {
  const path = useMemo(() => sparklinePath(points), [points]);
  if (!path) return null;
  return (
    <svg role="img" viewBox="0 0 600 80" preserveAspectRatio="none" className="mt-5 h-16 w-full" aria-label={copy.graphLabel} data-testid="chart-sparkline">
      <path d={path} fill="none" strokeWidth={1.75} vectorEffect="non-scaling-stroke"
        stroke={stale ? theme.graph.stale : theme.graph.live} strokeDasharray={stale ? '4 4' : undefined} />
    </svg>
  );
}

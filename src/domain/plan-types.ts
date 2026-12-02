import type { Changes, Status } from './types';

export const planKeys = [
  'side', 'entry', 'target', 'stop', 'contracts', 'fee',
  'current', 'minMinutes', 'bankroll', 'maxShare',
] as const;
export type PlanKey = typeof planKeys[number];
export type PlanDraft = Record<PlanKey, string>;
export type PlanValues = Record<Exclude<PlanKey, 'side'>, number | null> & { side: 'YES' | 'NO' | '' };
export interface ParsedPlan { values: PlanValues; errors: Partial<Record<PlanKey, string>> }
export interface PlanMath {
  cost: number | null; targetProfit: number | null; stopLoss: number | null;
  heldWinProfit: number | null; heldLoss: number | null;
  breakEvenRate: number | null; rewardRisk: number | null;
}
export interface PlanContext {
  spot: number | null; lastUpdate: number | null; strike: number | null;
  expirationAt: number | null;
}
export interface RuleContext extends PlanContext {
  status: Status; now: number; changes: Changes;
}
export interface RuleCheck {
  id: string; label: string; result: 'yes' | 'no' | 'unavailable'; detail: string;
}
export const outcomes = ['Unmarked', 'Win', 'Loss', 'Passed'] as const;
export type Outcome = typeof outcomes[number];
export interface JournalEntry {
  id: string; time: string; draft: PlanDraft; context: PlanContext;
  verdict: string; outcome: Outcome;
  marketInputs: { strike: string; yes: string; no: string; opening: string; expiration: string };
  checks: RuleCheck[];
}

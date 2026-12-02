import { providerConfig } from '../config/app';
import { planLogicCopy as text } from '../config/plan';
import { calculatePlan } from './plan-math';
import type { ParsedPlan, PlanDraft, RuleCheck, RuleContext } from './plan-types';

export function evaluatePlan(draft: PlanDraft, parsed: ParsedPlan, context: RuleContext) {
  const v = parsed.values;
  const math = calculatePlan(v);
  const missing: string[] = [];
  for (const key of ['side', 'entry', 'target', 'contracts', 'fee', 'current', 'minMinutes'] as const) {
    if (v[key] === null || v[key] === '') missing.push(text.labels[key]);
  }
  for (const key of Object.keys(parsed.errors) as (keyof PlanDraft)[]) {
    if (!missing.includes(text.labels[key])) missing.push(text.labels[key]);
  }
  const fresh = context.status === 'live' && context.spot !== null && context.spot > 0
    && Number.isFinite(context.spot) && context.lastUpdate !== null
    && Number.isFinite(context.lastUpdate)
    && context.now - context.lastUpdate <= providerConfig.staleMs
    && context.lastUpdate - context.now <= providerConfig.futureToleranceMs;
  if (!fresh) missing.push(text.missingFeed);
  if (context.expirationAt === null || !Number.isFinite(context.expirationAt)) missing.push(text.missingExpiry);
  else if (context.expirationAt <= context.now) missing.push(text.expired);
  if (context.strike === null || !Number.isFinite(context.strike) || context.strike <= 0) missing.push(text.missingStrike);
  const checks: RuleCheck[] = [];
  function add(id: string, label: string, value: boolean | null, detail: string) {
    checks.push({ id, label, result: value === null ? 'unavailable' : value ? 'yes' : 'no', detail });
    if (value === null && !missing.includes(label)) missing.push(label);
  }
  add('current', text.checks.current, v.current !== null && v.entry !== null ? v.current <= v.entry : null, text.details.manual);
  const validTime = context.expirationAt !== null && context.expirationAt > context.now && Number.isFinite(context.expirationAt);
  add('time', text.checks.time, validTime && v.minMinutes !== null
    ? (context.expirationAt! - context.now) / 60_000 >= v.minMinutes : null, text.details.time);
  const distance = fresh && context.strike !== null && Number.isFinite(context.strike) && context.strike > 0
    ? context.spot! - context.strike : null;
  const agrees = (value: number) => v.side === 'YES' ? value > 0 : value < 0;
  add('spot', text.checks.spot, distance !== null && v.side ? agrees(distance) : null,
    !fresh ? text.details.stale : distance === null ? text.details.missing
      : distance > 0 ? text.details.above : distance < 0 ? text.details.below : text.details.same);
  for (const minutes of [1, 5, 15] as const) {
    const change = context.changes[minutes];
    const value = fresh && change && Number.isFinite(change.dollars) ? change.dollars : null;
    add(`change-${minutes}`, text.checks.change(minutes), value !== null && v.side ? agrees(value) : null,
      !fresh ? text.details.stale : value === null ? text.details.missing
        : value > 0 ? text.details.positive : value < 0 ? text.details.negative : text.details.zero);
  }
  if (draft.bankroll.trim()) {
    add('bankroll', text.checks.bankroll, math.cost !== null && v.bankroll !== null ? math.cost <= v.bankroll : null, text.details.bankroll);
  }
  if (draft.maxShare.trim()) {
    add('share', text.checks.share, math.cost !== null && v.bankroll !== null && v.maxShare !== null
      ? math.cost <= v.bankroll * v.maxShare / 100 : null, text.details.share);
  }
  if (v.entry !== null && v.contracts !== null && v.fee !== null && math.cost === null) missing.push(text.finite);
  const failures = checks.filter(check => check.result === 'no').map(check => text.failures[check.id] ?? check.label);
  const verdict = missing.length ? text.notEnough + [...new Set(missing)].join('; ')
    : failures.length ? text.notMet + failures.join('; ') : text.met;
  return { checks, verdict };
}

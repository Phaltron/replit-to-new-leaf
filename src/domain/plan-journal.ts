import { planLogicCopy as text } from '../config/plan';
import { decodeDraft } from './plan-validation';
import { outcomes, type JournalEntry, type Outcome, type PlanContext, type RuleCheck } from './plan-types';

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(text.corrupted);
  return value as Record<string, unknown>;
}
function nullableNumber(value: unknown) {
  if (value === null || (typeof value === 'number' && Number.isFinite(value))) return value;
  throw new Error(text.corrupted);
}
function context(value: unknown): PlanContext {
  const c = record(value);
  return {
    spot: nullableNumber(c['spot']), lastUpdate: nullableNumber(c['lastUpdate']),
    strike: nullableNumber(c['strike']), expirationAt: nullableNumber(c['expirationAt']),
  };
}
export function isOutcome(value: string): value is Outcome {
  return outcomes.some(outcome => outcome === value);
}
function manualInputs(value: unknown): JournalEntry['marketInputs'] {
  const r = record(value);
  const keys = ['strike', 'yes', 'no', 'opening', 'expiration'] as const;
  const result = { strike: '', yes: '', no: '', opening: '', expiration: '' };
  for (const key of keys) {
    const field = r[key];
    if (typeof field !== 'string') throw new Error(text.corrupted);
    result[key] = field;
  }
  return result;
}
function checks(value: unknown): RuleCheck[] {
  if (!Array.isArray(value)) throw new Error(text.corrupted);
  return value.map((raw: unknown) => {
    const r = record(raw);
    if (typeof r['id'] !== 'string' || typeof r['label'] !== 'string' || typeof r['detail'] !== 'string'
      || (r['result'] !== 'yes' && r['result'] !== 'no' && r['result'] !== 'unavailable')) throw new Error(text.corrupted);
    return { id: r['id'], label: r['label'], detail: r['detail'], result: r['result'] };
  });
}
export function decodeJournal(value: unknown): JournalEntry[] {
  if (!Array.isArray(value)) throw new Error(text.corrupted);
  const ids = new Set<string>();
  return value.map((raw: unknown) => {
    const e = record(raw);
    if (typeof e['id'] !== 'string' || !e['id'] || ids.has(e['id']) || typeof e['time'] !== 'string'
      || !Number.isFinite(Date.parse(e['time'])) || typeof e['verdict'] !== 'string'
      || typeof e['outcome'] !== 'string' || !isOutcome(e['outcome'])) throw new Error(text.corrupted);
    ids.add(e['id']);
    return {
      id: e['id'], time: e['time'], draft: decodeDraft(e['draft']), context: context(e['context']),
      verdict: e['verdict'], outcome: e['outcome'],
      marketInputs: manualInputs(e['marketInputs']), checks: checks(e['checks']),
    };
  });
}
export function journalCounts(entries: JournalEntry[]) {
  const counts: Record<Outcome, number> = { Unmarked: 0, Win: 0, Loss: 0, Passed: 0 };
  for (const entry of entries) counts[entry.outcome]++;
  return counts;
}

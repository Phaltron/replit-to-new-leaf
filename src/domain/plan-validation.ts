import { emptyPlan, planLogicCopy as text } from '../config/plan';
import { parseField } from './fields';
import { planKeys, type ParsedPlan, type PlanDraft, type PlanKey, type PlanValues } from './plan-types';

function parseNumber(raw: string, key: Exclude<PlanKey, 'side'>) {
  if (!raw.trim()) return { value: null, error: null };
  if (['entry', 'target', 'stop', 'current'].includes(key)) return parseField(raw, 'cents');
  const input = raw.trim().replace(/^\$\s*/, '').replace(/\s*%$/, '');
  // Units are only accepted in their own fields.
  if ((raw.includes('$') && !['fee', 'bankroll'].includes(key))
    || (raw.includes('%') && key !== 'maxShare')) return { value: null, error: text.invalid };
  if (!/^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)$/.test(input)) {
    return { value: null, error: text.invalid };
  }
  const value = Number(input.replace(/,/g, ''));
  let error: string | null = null;
  if (!Number.isFinite(value) || value > Number.MAX_SAFE_INTEGER / 100) error = text.tooLarge;
  else if (value < 0) error = text.nonnegative;
  else if (key === 'contracts' && (!Number.isSafeInteger(value) || value < 1)) error = text.contracts;
  else if (key === 'maxShare' && (value <= 0 || value > 100)) error = text.share;
  else if (['fee', 'bankroll'].includes(key) && Math.abs(value * 100 - Math.round(value * 100)) > 1e-6) error = text.precision;
  return { value: error ? null : value, error };
}

export function parsePlan(draft: PlanDraft): ParsedPlan {
  const values: PlanValues = {
    side: draft.side === 'YES' || draft.side === 'NO' ? draft.side : '',
    entry: null, target: null, stop: null, contracts: null, fee: null,
    current: null, minMinutes: null, bankroll: null, maxShare: null,
  };
  const errors: ParsedPlan['errors'] = {};
  if (draft.side && !values.side) errors.side = text.side;
  for (const key of planKeys) {
    if (key === 'side') continue;
    const parsed = parseNumber(draft[key], key);
    values[key] = parsed.value;
    if (parsed.error) errors[key] = parsed.error;
  }
  return { values, errors };
}

export function decodeDraft(value: unknown): PlanDraft {
  if (!value || typeof value !== 'object') throw new Error(text.corrupted);
  const draft = { ...emptyPlan };
  for (const key of planKeys) {
    if (!(key in value)) throw new Error(text.corrupted);
    const raw: unknown = Reflect.get(value, key);
    if (typeof raw !== 'string') throw new Error(text.corrupted);
    draft[key] = raw;
  }
  return draft;
}

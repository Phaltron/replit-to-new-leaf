import assert from 'node:assert/strict';
import { test } from 'vitest';
import { emptyPlan } from '../config/plan';
import { dateExpiration, readExpiration } from '../domain/manual-expiration';
import { calculatePlan, bankrollWarnings } from '../domain/plan-math';
import { evaluatePlan } from '../domain/plan-rules';
import { decodeDraft, parsePlan } from '../domain/plan-validation';
import { decodeJournal, journalCounts } from '../domain/plan-journal';
import type { JournalEntry, PlanDraft, RuleContext } from '../domain/plan-types';
import { countdown } from '../domain/time';

const sample: PlanDraft = {
  ...emptyPlan, side: 'NO', entry: '20', target: '76', contracts: '10', fee: '0',
  current: '19', minMinutes: '5',
};
const now = new Date(2026, 11, 2, 12, 0).getTime();
const context: RuleContext = {
  now, spot: 1600, strike: 1650, lastUpdate: now, status: 'live',
  expirationAt: now + 10 * 60_000,
  changes: { 1: { dollars: -1, percent: -0.1 }, 5: { dollars: -2, percent: -0.2 }, 15: { dollars: -3, percent: -0.3 } },
};
const math = (draft: Partial<PlanDraft> = {}) => calculatePlan(parsePlan({ ...sample, ...draft }).values);
const rules = (draft: Partial<PlanDraft> = {}, c: Partial<RuleContext> = {}) => {
  const d = { ...sample, ...draft };
  return evaluatePlan(d, parsePlan(d), { ...context, ...c });
};

test('Required NO/20c/76c/10/fee0 example gives exact requested amounts', () => {
  const result = math();
  assert.equal(result.cost, 2);
  assert.equal(result.targetProfit, 5.6);
  assert.equal(result.heldWinProfit, 8);
  assert.equal(result.heldLoss, -2);
  assert.equal(result.breakEvenRate, 20);
});
test('Explicit total fee is applied once to every outcome and break-even', () => {
  const result = math({ fee: '1', stop: '10' });
  assert.equal(result.cost, 3);
  assert.equal(result.targetProfit, 4.6);
  assert.equal(result.stopLoss, -2);
  assert.equal(result.heldWinProfit, 7);
  assert.equal(result.heldLoss, -3);
  assert.equal(result.breakEvenRate, 30);
  assert.equal(result.rewardRisk, 2.3);
});
test('Missing fee is never assumed zero', () => {
  assert.equal(math({ fee: '' }).cost, null);
  assert.match(rules({ fee: '' }).verdict, /^Not enough data: .*total fee/);
});
test('Optional stop and optional caps have no numerical defaults', () => {
  assert.equal(math().stopLoss, null);
  assert.equal(math().rewardRisk, null);
  const v = parsePlan(sample).values;
  assert.equal(bankrollWarnings(v, calculatePlan(v)).length, 2);
  assert.equal(rules().verdict, 'Your rules are met');
});
test('Ratio only exists for positive target result and negative stop result', () => {
  assert.equal(math({ stop: '10' }).rewardRisk, 5.6);
  assert.equal(math({ stop: '20' }).rewardRisk, null);
  assert.equal(math({ stop: '30' }).rewardRisk, null);
  assert.equal(math({ target: '10', stop: '5' }).rewardRisk, null);
});
test('Formatted cents/dollars accepted, invalid inputs and unit misuse rejected', () => {
  const parsed = parsePlan({ ...sample, entry: '20c', fee: '$1.00', bankroll: '$1,650', maxShare: '5%' });
  assert.deepEqual(parsed.errors, {});
  assert.equal(parsePlan({ ...sample, fee: '-1' }).errors.fee, 'Enter zero or a positive amount.');
  for (const update of [
    { contracts: '1.5' }, { contracts: '0' }, { fee: '-1' }, { fee: '0.001' },
    { entry: '101' }, { target: 'abc' }, { current: '$20' }, { fee: 'Infinity' },
    { entry: '0x20' }, { maxShare: '101' }, { maxShare: '0' }, { bankroll: '1e3' },
  ]) assert.ok(Object.keys(parsePlan({ ...sample, ...update }).errors).length > 0);
});
test('Zero and 100 cent boundaries are valid; break-even can exceed 100 without being predictive', () => {
  assert.equal(math({ entry: '0' }).cost, 0);
  assert.equal(math({ entry: '100', fee: '1' }).breakEvenRate, 110);
  assert.equal(math({ entry: '100' }).heldWinProfit, 0);
});
test('Bankroll and share warnings use full cost and participate in rules', () => {
  assert.match(rules({ bankroll: '1' }).verdict, /^Your rules are not met:/);
  assert.match(rules({ bankroll: '10', maxShare: '10' }).verdict, /^Your rules are not met:/);
  assert.match(rules({ maxShare: '5' }).verdict, /^Not enough data:/);
  assert.equal(rules({ bankroll: '10', maxShare: '20' }).verdict, 'Your rules are met');
});
test('Stale status, old timestamp, missing price, and future clock mismatch cannot pass', () => {
  for (const c of [
    { status: 'error' as const }, { lastUpdate: now - 30_001 }, { spot: null },
    { lastUpdate: null }, { lastUpdate: now + 5001 }, { spot: Number.NaN },
  ]) assert.match(rules({}, c).verdict, /^Not enough data:/);
});
test('Missing and passed expiration always override failed rules', () => {
  for (const expirationAt of [null, now, now - 1, now - 90_000_000]) {
    assert.match(rules({ current: '90' }, { expirationAt }).verdict, /^Not enough data:/);
  }
});
test('Rule failures, missing history and zero movement produce correct tri-state results', () => {
  assert.match(rules({ current: '21' }).verdict, /^Your rules are not met:/);
  assert.match(rules({ minMinutes: '11' }).verdict, /^Your rules are not met:/);
  assert.match(rules({ side: 'YES' }).verdict, /^Your rules are not met:/);
  assert.equal(rules({}, { spot: 1650 }).checks.find(c => c.id === 'spot')?.result, 'no');
  const missing = rules({}, { changes: { ...context.changes, 15: null } });
  assert.equal(missing.checks.find(c => c.id === 'change-15')?.result, 'unavailable');
  assert.match(missing.verdict, /^Not enough data:/);
  assert.equal(rules({}, { changes: { ...context.changes, 1: { dollars: 0, percent: 0 } } })
    .checks.find(c => c.id === 'change-1')?.result, 'no');
});
test('YES agreement is symmetric with NO and current=max boundary passes', () => {
  assert.equal(rules({ side: 'YES', current: '20' }, {
    spot: 1700, changes: {
      1: { dollars: 1, percent: 0.1 }, 5: { dollars: 1, percent: 0.1 }, 15: { dollars: 1, percent: 0.1 },
    },
  }).verdict, 'Your rules are met');
});
test('Expiration retains entered date across midnight and never rolls tomorrow', () => {
  const before = new Date(2026, 11, 2, 23, 55).getTime();
  const at = dateExpiration('23:59', before);
  assert.equal(at, new Date(2026, 11, 2, 23, 59).getTime());
  const saved = JSON.stringify({ raw: '23:59', at });
  const restored = readExpiration('23:59', saved);
  assert.equal(restored, at);
  assert.equal(countdown('', before + 2 * 60 * 60_000, restored).expired, true);
  assert.equal(readExpiration('00:05', saved), null);
  assert.equal(readExpiration('23:59', ''), null);
  assert.equal(dateExpiration('24:00', before), null);
  assert.equal(dateExpiration('12:60', before), null);
});
test('Quarter-hour fallback and expired fixed timestamp are separate', () => {
  assert.equal(countdown('', now, null).remaining, 15 * 60_000);
  const result = countdown('', now + 24 * 60 * 60_000, now - 1);
  assert.equal(result.expired, true);
  assert.equal(result.remaining, 0);
});
test('Malformed saved data is rejected rather than replaced', () => {
  assert.throws(() => decodeJournal({}));
  assert.throws(() => decodeDraft({ side: 'NO' }));
  assert.throws(() => decodeJournal([{ id: 'a' }]));
});
test('Journal snapshots retain inputs/verdict and counts only use manual marks', () => {
  const entry: JournalEntry = {
    id: 'local-test', time: new Date(now).toISOString(), draft: { ...sample },
    context: { spot: 1600, strike: 1650, lastUpdate: now, expirationAt: context.expirationAt },
    verdict: rules().verdict, outcome: 'Unmarked',
    marketInputs: { strike: '1650', yes: '', no: '', opening: '', expiration: '12:10' },
    checks: rules().checks,
  };
  const restored = decodeJournal(JSON.parse(JSON.stringify([entry])) as unknown);
  assert.deepEqual(restored, [entry]);
  assert.deepEqual(journalCounts(restored), { Unmarked: 1, Win: 0, Loss: 0, Passed: 0 });
  restored[0]!.outcome = 'Win';
  assert.equal(journalCounts(restored).Win, 1);
  assert.equal(entry.outcome, 'Unmarked');
});

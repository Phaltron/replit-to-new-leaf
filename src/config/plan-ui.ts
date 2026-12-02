import type { PlanKey } from '../domain/plan-types';
export type { Outcome } from '../domain/plan-types';
import type { Outcome } from '../domain/plan-types';
export type PlanFieldKey = Exclude<PlanKey, 'side'>;

type FieldUi = { label: string; unit: string; prefix?: boolean; helper: string; placeholder: string };

export const planFields: Record<PlanFieldKey, FieldUi> = {
  entry: { label: 'Max entry price', unit: 'cents', helper: 'The most you are willing to pay per contract, 0 to 100 cents. Used for all arithmetic below.', placeholder: 'Example: 45' },
  target: { label: 'Target price', unit: 'cents', helper: 'The contract price at which you planned to exit, 0 to 100 cents.', placeholder: 'Example: 70' },
  stop: { label: 'Optional stop price', unit: 'cents', helper: 'Optional. The contract price at which you planned to exit early. Leave blank to skip.', placeholder: 'Example: 30' },
  contracts: { label: 'Number of contracts', unit: 'qty', helper: 'How many contracts this plan covers. Whole number.', placeholder: 'Example: 10' },
  fee: { label: 'Total fee in dollars', unit: '$', prefix: true, helper: 'All fees for this plan as one dollar total. There is no default; type 0 if you expect no fee.', placeholder: 'Example: 0.70' },
  current: { label: 'Current contract price manually entered', unit: 'cents', helper: 'What the contract costs right now, typed by you from the platform. Never fetched.', placeholder: 'Example: 44' },
  minMinutes: { label: 'Minimum minutes left', unit: 'min', helper: 'Your rule: the least time that must remain before your entered expiration.', placeholder: 'Example: 5' },
  bankroll: { label: 'Optional bankroll dollars', unit: '$', prefix: true, helper: 'Optional. Total money you set aside. Cost is checked against this amount, including when no share is set.', placeholder: 'Example: 200' },
  maxShare: { label: 'Optional max bankroll share percent', unit: '%', helper: 'Optional. Your rule for the largest part of the bankroll one plan may cost.', placeholder: 'Example: 5' },
};

export const planFieldOrder: PlanFieldKey[] = ['entry', 'target', 'stop', 'contracts', 'fee', 'current', 'minMinutes', 'bankroll', 'maxShare'];

export const planUi = {
  eyebrow: 'Trade plan checklist',
  title: 'Compare your numbers with your own rules',
  intro: 'A personal checklist for numbers you type in yourself. It does not predict outcomes, is not a trading signal, and does not tell you what to do.',
  sideLabel: 'Side',
  sideHelp: 'Which side your plan is about. Both sides are treated the same.',
  sides: [{ value: 'YES', label: 'YES/UP' }, { value: 'NO', label: 'NO/DOWN' }] as const,
  sideNone: 'Not chosen',
  selected: ' (selected)',
  numbersTitle: 'Your numbers',
  numbersNote: 'Calculated from your max entry price and your one entered total fee, applied once in each outcome. Dollar results are rounded to cents. These are arithmetic only: no predicted outcomes, execution guarantees, or settlement guarantees. A target or stop does not place an order.',
  unavailable: 'Unavailable',
  math: {
    cost: 'Cost at max entry, including fee',
    targetProfit: 'Result if exited at target',
    stopLoss: 'Result if exited at stop',
    heldWinProfit: 'Result if held and contract pays $1',
    heldLoss: 'Result if held and contract pays $0',
    breakEvenRate: 'Break-even rate (arithmetic only)',
    rewardRisk: 'Target result to stop result ratio',
  },
  breakEvenNote: 'Break-even rate is the share of held contracts that would need to pay out just to cover cost. It is not an estimated chance of anything.',
  rulesTitle: 'Your rules',
  result: { yes: 'Yes', no: 'No', unavailable: 'Unavailable' },
  verdictLabel: 'Checklist summary',
  warningsTitle: 'Things to double-check',
  save: 'Save this plan',
  saveHelp: 'Saves your inputs and the checklist summary to this device, even if data is missing.',
  journalTitle: 'Plan journal',
  journalWarning: 'Saved only in this browser on this device. These are notes about plans, not real trades, and may be lost if browser data is cleared.',
  journalEmpty: 'No saved plans yet. Saved plans appear here with their time, inputs and summary.',
  storageProblem: 'Storage problem:',
  outcomeLabel: 'Mark result',
  outcomes: ['Unmarked', 'Win', 'Loss', 'Passed'] as Outcome[],
  countsLabel: 'Saved plans by your mark',
  showInputs: 'Show full inputs and context',
  context: { spot: 'Spot price at save', lastUpdate: 'Last price update', strike: 'Strike', expirationAt: 'Entered expiration' },
  blank: 'blank',
  savedAt: 'Saved',
};

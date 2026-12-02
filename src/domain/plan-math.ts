import { planLogicCopy as text } from '../config/plan';
import type { PlanMath, PlanValues } from './plan-types';

const safe = (value: number) => Number.isFinite(value) && Math.abs(value) <= Number.MAX_SAFE_INTEGER / 100 ? value : null;
const money = (value: number) => safe(Math.round((value + Number.EPSILON) * 100) / 100);

export function calculatePlan(v: PlanValues): PlanMath {
  const result: PlanMath = {
    cost: null, targetProfit: null, stopLoss: null, heldWinProfit: null,
    heldLoss: null, breakEvenRate: null, rewardRisk: null,
  };
  if (v.entry === null || v.contracts === null || v.fee === null) return result;
  const n = v.contracts;
  result.cost = money(v.entry * n / 100 + v.fee);
  if (result.cost === null) return result;
  result.heldWinProfit = money((100 - v.entry) * n / 100 - v.fee);
  result.heldLoss = money(-v.entry * n / 100 - v.fee);
  result.breakEvenRate = safe(v.entry + v.fee / n * 100);
  if (v.target !== null) result.targetProfit = money((v.target - v.entry) * n / 100 - v.fee);
  if (v.stop !== null) result.stopLoss = money((v.stop - v.entry) * n / 100 - v.fee);
  if (result.targetProfit !== null && result.targetProfit > 0 && result.stopLoss !== null && result.stopLoss < 0) {
    result.rewardRisk = safe(result.targetProfit / -result.stopLoss);
  }
  return result;
}

export function bankrollWarnings(v: PlanValues, math: PlanMath): string[] {
  const warnings: string[] = [];
  if (v.bankroll === null) warnings.push(text.noBankroll);
  if (v.maxShare === null) warnings.push(text.noShare);
  if (v.maxShare !== null && v.bankroll === null) warnings.push(text.shareNeedsBankroll);
  if (v.bankroll !== null && math.cost === null) warnings.push(text.bankUnavailable);
  if (math.cost !== null && v.bankroll !== null) {
    if (math.cost > v.bankroll) warnings.push(text.costExceeds);
    if (v.maxShare !== null && math.cost > v.bankroll * v.maxShare / 100) warnings.push(text.shareExceeds);
  }
  if (v.entry !== null && v.contracts !== null && v.fee !== null && math.cost === null) warnings.push(text.finite);
  return warnings;
}

import { useState } from 'react';
import { planLogicCopy as text } from '../config/plan';
import { journalCounts } from '../domain/plan-journal';
import { bankrollWarnings, calculatePlan } from '../domain/plan-math';
import { evaluatePlan } from '../domain/plan-rules';
import { parsePlan } from '../domain/plan-validation';
import type { Outcome, PlanContext } from '../domain/plan-types';
import type { useEthMarket } from './use-eth-market';
import type { SavedFields } from './use-saved-fields';
import { usePlanStorage } from './use-plan-storage';

interface PlanProps {
  market: ReturnType<typeof useEthMarket>; fields: SavedFields; now: number;
}
export function useTradePlan({ market, fields, now }: PlanProps) {
  const storage = usePlanStorage();
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const parsed = parsePlan(storage.draft);
  const math = calculatePlan(parsed.values);
  const context: PlanContext = {
    spot: market.price, lastUpdate: market.lastUpdate,
    strike: fields.strike.value, expirationAt: fields.expirationAt,
  };
  const rules = evaluatePlan(storage.draft, parsed, { ...context, now, status: market.status, changes: market.changes });
  const savePlan = () => {
    const savedNow = Date.now();
    const snapshotRules = evaluatePlan(storage.draft, parsed, {
      ...context, now: savedNow, status: market.status, changes: market.changes,
    });
    const success = storage.updateJournal(current => [{
      id: crypto.randomUUID(), time: new Date(savedNow).toISOString(),
      draft: { ...storage.draft }, context: { ...context },
      verdict: snapshotRules.verdict, checks: snapshotRules.checks, outcome: 'Unmarked',
      marketInputs: {
        strike: fields.strikeRaw, yes: fields.yesRaw, no: fields.noRaw,
        opening: fields.openRaw, expiration: fields.expRaw,
      },
    }, ...current]);
    setSaveMessage(success ? text.saved : null);
  };
  const setOutcome = (id: string, outcome: Outcome) => {
    storage.updateJournal(current => current.map(entry => entry.id === id ? { ...entry, outcome } : entry));
    setSaveMessage(null);
  };
  return {
    ...storage, parsed, math, ...rules,
    warnings: bankrollWarnings(parsed.values, math),
    savePlan, setOutcome, saveMessage, counts: journalCounts(storage.journal),
  };
}

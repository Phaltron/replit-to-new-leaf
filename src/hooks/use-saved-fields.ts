import { useEffect, useState } from 'react';
import { storageKeys } from '../config/app';
import { planLogicCopy, planStorage } from '../config/plan';
import { parseField } from '../domain/fields';
import { dateExpiration, readExpiration } from '../domain/manual-expiration';

function usePersistedState(key: string) {
  const [value, setValue] = useState(() => {
    try { return localStorage.getItem(key) ?? ''; } catch { return ''; }
  });
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    try { localStorage.setItem(key, value); }
    catch { setError(planLogicCopy.storage); }
  }, [key, value]);
  return [value, setValue, error] as const;
}

// prefix 'eth-tracker' keeps the existing ETH keys; other assets get their own.
export function useSavedFields(prefix = 'eth-tracker') {
  const k = (key: string) => key.replace(/^eth-tracker/, prefix);
  const [strikeRaw, setStrike, strikeError] = usePersistedState(k(storageKeys.strike));
  const [yesRaw, setYes, yesError] = usePersistedState(k(storageKeys.yes));
  const [noRaw, setNo, noError] = usePersistedState(k(storageKeys.no));
  const [yesBidRaw, setYesBid, yesBidError] = usePersistedState(`${prefix}:yes-bid`);
  const [noBidRaw, setNoBid, noBidError] = usePersistedState(`${prefix}:no-bid`);
  const [closeRaw, setClose, closeError] = usePersistedState(`${prefix}:contract-close`);
  const [contractsRaw, setContracts, contractsError] = usePersistedState(`${prefix}:contracts`);
  const count = contractsRaw.trim() === '' ? 1 : /^\d+$/.test(contractsRaw) ? Number(contractsRaw) : NaN;
  const contracts = Number.isSafeInteger(count) && count > 0 ? count : null;
  const closeAt = closeRaw === '' ? null : new Date(closeRaw).getTime();
  const [openRaw, setOpen, openError] = usePersistedState(k(storageKeys.open));
  const [expRaw, setExpRaw, expError] = usePersistedState(k(storageKeys.exp));
  const [datedExpiration, setDatedExpiration, dateError] = usePersistedState(k(planStorage.expiration));
  const setExp = (raw: string) => {
    const at = dateExpiration(raw, Date.now());
    setExpRaw(raw);
    setDatedExpiration(at === null ? '' : JSON.stringify({ raw, at }));
  };
  const expirationAt = readExpiration(expRaw, datedExpiration);
  const storageError = strikeError ?? yesError ?? noError ?? openError ?? expError ?? dateError ?? yesBidError ?? noBidError ?? closeError ?? contractsError;
  const clear = () => { setStrike(''); setYes(''); setNo(''); setOpen(''); setExp(''); setYesBid(''); setNoBid(''); setClose(''); setContracts(''); };
  return {
    strikeRaw, setStrike, yesRaw, setYes, noRaw, setNo, openRaw, setOpen, expRaw, setExp, clear,
    expirationAt, storageError,
    yesBidRaw, setYesBid, noBidRaw, setNoBid, closeRaw, setClose, closeAt, contractsRaw, setContracts, contracts,
    yesBid: parseField(yesBidRaw, 'cents'), noBid: parseField(noBidRaw, 'cents'),
    strike: parseField(strikeRaw, 'strike'), yes: parseField(yesRaw, 'cents'), no: parseField(noRaw, 'cents'),
  };
}
export type SavedFields = ReturnType<typeof useSavedFields>;

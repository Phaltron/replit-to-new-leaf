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

export function useSavedFields() {
  const [strikeRaw, setStrike, strikeError] = usePersistedState(storageKeys.strike);
  const [yesRaw, setYes, yesError] = usePersistedState(storageKeys.yes);
  const [noRaw, setNo, noError] = usePersistedState(storageKeys.no);
  const [openRaw, setOpen, openError] = usePersistedState(storageKeys.open);
  const [expRaw, setExpRaw, expError] = usePersistedState(storageKeys.exp);
  const [datedExpiration, setDatedExpiration, dateError] = usePersistedState(planStorage.expiration);
  const setExp = (raw: string) => {
    const at = dateExpiration(raw, Date.now());
    setExpRaw(raw);
    setDatedExpiration(at === null ? '' : JSON.stringify({ raw, at }));
  };
  const expirationAt = readExpiration(expRaw, datedExpiration);
  const storageError = strikeError ?? yesError ?? noError ?? openError ?? expError ?? dateError;
  const clear = () => { setStrike(''); setYes(''); setNo(''); setOpen(''); setExp(''); };
  return {
    strikeRaw, setStrike, yesRaw, setYes, noRaw, setNo, openRaw, setOpen, expRaw, setExp, clear,
    expirationAt, storageError,
    strike: parseField(strikeRaw, 'strike'), yes: parseField(yesRaw, 'cents'), no: parseField(noRaw, 'cents'),
  };
}
export type SavedFields = ReturnType<typeof useSavedFields>;

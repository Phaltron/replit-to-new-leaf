import { useCallback, useEffect, useState } from 'react';
import { emptyPlan, planLogicCopy as text, planStorage } from '../config/plan';
import { decodeJournal } from '../domain/plan-journal';
import { decodeDraft } from '../domain/plan-validation';
import type { JournalEntry, PlanDraft, PlanKey } from '../domain/plan-types';

function loadDraft() {
  const raw = localStorage.getItem(planStorage.draft);
  return raw === null ? { ...emptyPlan } : decodeDraft(JSON.parse(raw) as unknown);
}
function loadJournal() {
  const raw = localStorage.getItem(planStorage.journal);
  return raw === null ? [] : decodeJournal(JSON.parse(raw) as unknown);
}
export function usePlanStorage() {
  const [initial] = useState(() => {
    let draft: PlanDraft = { ...emptyPlan };
    let journal: JournalEntry[] = [];
    let error: string | null = null;
    let draftReadable = true;
    try { draft = loadDraft(); } catch { error = text.corrupted; draftReadable = false; }
    try { journal = loadJournal(); } catch { error = text.corrupted; }
    return { draft, journal, error, draftReadable };
  });
  const [draft, setDraft] = useState(initial.draft);
  const [journal, setJournal] = useState(initial.journal);
  const [storageError, setStorageError] = useState(initial.error);
  const [draftReadable, setDraftReadable] = useState(initial.draftReadable);
  const setField = useCallback((key: PlanKey, value: string) => {
    setDraft(current => {
      const next = { ...current, [key]: value };
      if (draftReadable) {
        try { localStorage.setItem(planStorage.draft, JSON.stringify(next)); }
        catch { setStorageError(text.storage); }
      } else setStorageError(text.corrupted);
      return next;
    });
  }, [draftReadable]);
  const updateJournal = useCallback((update: (current: JournalEntry[]) => JournalEntry[]) => {
    let current: JournalEntry[];
    try { current = loadJournal(); }
    catch {
      setStorageError(text.corrupted);
      return false;
    }
    try {
      const latest = update(current);
      localStorage.setItem(planStorage.journal, JSON.stringify(latest));
      setJournal(latest);
      return true;
    } catch {
      setStorageError(text.storage);
      return false;
    }
  }, []);
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.storageArea !== localStorage) return;
      try {
        if (event.key === planStorage.journal || event.key === null) setJournal(loadJournal());
        if (event.key === planStorage.draft || event.key === null) {
          setDraft(loadDraft());
          setDraftReadable(true);
        }
      } catch { setStorageError(text.corrupted); }
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  return { draft, setField, journal, updateJournal, storageError };
}

import { useEffect, useState, useSyncExternalStore, type Dispatch, type SetStateAction } from 'react';
import { emptyProgress, parseProgress, type Progress } from './engine/progress';

const KEY = 'qa-gym:progress';
const DRAFT = 'qa-gym:draft:';

let state: Progress = parseProgress(localStorage.getItem(KEY));
const listeners = new Set<() => void>();

export function setProgress(update: (p: Progress) => Progress) {
  state = update(state);
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}

export function resetProgress() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(DRAFT))
    .forEach((k) => localStorage.removeItem(k));
  setProgress(() => emptyProgress());
}

export const exportProgress = () => JSON.stringify(state, null, 2);

/** Returns false if the text is not a progress file. */
export function importProgress(text: string): boolean {
  try {
    if (JSON.parse(text)?.version !== 1) return false;
  } catch {
    return false;
  }
  setProgress(() => parseProgress(text));
  return true;
}

/** Work in progress on an exercise, kept per lesson so a reload does not lose it. */
export function useDraft<T>(lessonId: string, initial: T): [T, Dispatch<SetStateAction<T>>] {
  const key = DRAFT + lessonId;
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

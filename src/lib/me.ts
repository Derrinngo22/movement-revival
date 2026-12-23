import { useSyncExternalStore } from 'react';

import type { Person } from '@/lib/types';

/**
 * Who is using the app ("pick your name", no passwords). Saved in the browser on web so friends
 * only pick once; kept in memory on native for now.
 */
type Me = Pick<Person, 'id' | 'name'>;
const KEY = 'movement-revival:me';
const listeners = new Set<() => void>();
const storage = typeof localStorage === 'undefined' ? null : localStorage;

function load(): Me | null {
  try {
    const raw = storage?.getItem(KEY);
    return raw ? (JSON.parse(raw) as Me) : null;
  } catch {
    return null;
  }
}

let me: Me | null = load();

export function setMe(next: Me | null) {
  me = next;
  try {
    if (next) storage?.setItem(KEY, JSON.stringify(next));
    else storage?.removeItem(KEY);
  } catch {
    // Private browsing etc.: still works for this visit.
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The current person, or null. Always null during server rendering. */
export function useMe(): Me | null {
  return useSyncExternalStore(subscribe, () => me, () => null);
}

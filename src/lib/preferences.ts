export function readPreference<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const value = localStorage.getItem(`jv:${key}`) as T;
    return allowed.includes(value) ? value : fallback;
  } catch { return fallback; }
}

export function savePreference(key: string, value: string) {
  try { localStorage.setItem(`jv:${key}`, value); } catch { /* Storage may be disabled. */ }
}

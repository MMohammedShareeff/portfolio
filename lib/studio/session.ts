import type { Connection } from "./github";

/**
 * Remembers the key between visits. By default only until the tab closes; "remember on this device"
 * keeps it. Storage can be blocked, in which case the owner is simply asked again.
 */
const KEY = "studio-connection";

export function rememberConnection(connection: Connection, keep: boolean) {
  forgetConnection();
  try {
    (keep ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(connection));
  } catch {
    // Blocked storage: this visit still works.
  }
}

export function savedConnection(): Connection | null {
  try {
    const raw = sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY);
    const value = raw ? (JSON.parse(raw) as Partial<Connection>) : null;
    return value?.token && value.repo && value.branch ? (value as Connection) : null;
  } catch {
    return null;
  }
}

export function forgetConnection() {
  try {
    sessionStorage.removeItem(KEY);
    localStorage.removeItem(KEY);
  } catch {
    // Nothing was stored, then.
  }
}

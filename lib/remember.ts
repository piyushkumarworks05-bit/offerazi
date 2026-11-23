/**
 * "Stay logged in on this box-office machine" (login screen).
 * Ticked (default): normal Supabase session.
 * Unticked: we mark this browser tab session; when the browser is closed and reopened,
 * RememberGuard signs the user out.
 */
const KEY = "offerazi:remember";
const ALIVE = "offerazi:alive";

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

export function setRemember(remember: boolean) {
  safe(() => {
    localStorage.setItem(KEY, remember ? "1" : "0");
    sessionStorage.setItem(ALIVE, "1");
  }, undefined);
}

/** True when the user asked not to be remembered and this is a fresh browser session. */
export function shouldForget(): boolean {
  return safe(() => localStorage.getItem(KEY) === "0" && sessionStorage.getItem(ALIVE) !== "1", false);
}

export function clearRemember() {
  safe(() => localStorage.removeItem(KEY), undefined);
}

/**
 * The app's two looks. "filmi" is the Stitch design (dark only). "pro" is the calm look,
 * with dark, light or "match my device" modes. The choice lives in two cookies on this
 * device, so the server renders the right look on the first paint (no flash).
 * Public pages (landing, start, signup, login...) always use Filmi.
 */
export type Look = "filmi" | "pro";
export type Mode = "dark" | "light" | "system";

export const LOOK_COOKIE = "oz_look";
export const MODE_COOKIE = "oz_mode";
/** Request headers the proxy fills in, read by the root layout. */
export const LOOK_HEADER = "x-oz-look";
export const MODE_HEADER = "x-oz-mode";

const ONE_YEAR = 60 * 60 * 24 * 365;

export function parseLook(v: string | null | undefined): Look {
  return v === "pro" ? "pro" : "filmi";
}
export function parseMode(v: string | null | undefined): Mode {
  return v === "light" || v === "system" ? v : "dark";
}

/** Signed-in areas follow the saved look; everything else stays Filmi. */
export function usesSavedLook(pathname: string): boolean {
  return ["/app", "/onboarding"].some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function readCookie(name: string): string | null {
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : null;
}

/** Client only: the saved choice on this device. */
export function savedLook(): { look: Look; mode: Mode } {
  return { look: parseLook(readCookie(LOOK_COOKIE)), mode: parseMode(readCookie(MODE_COOKIE)) };
}

/** Client only: sets the look on the page now, and saves it for next time. */
export function applyLook(look: Look, mode: Mode) {
  const opts = `; path=/; max-age=${ONE_YEAR}; samesite=lax`;
  document.cookie = `${LOOK_COOKIE}=${look}${opts}`;
  document.cookie = `${MODE_COOKIE}=${mode}${opts}`;
  const html = document.documentElement;
  if (usesSavedLook(window.location.pathname)) {
    html.dataset.look = look;
    html.dataset.mode = mode;
  }
}

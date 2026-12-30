import { analyticsConfig } from "@/config/analytics";

export const ANALYTICS_EXCLUSION_KEY = "analytics-excluded";
export const ANALYTICS_DISABLE_KEY = `ga-disable-${analyticsConfig.trackingId}`;

export type BrowserExclusion = "unset" | "excluded" | "included" | "unavailable";

export function readBrowserExclusion(): BrowserExclusion {
  try {
    const saved = window.localStorage.getItem(ANALYTICS_EXCLUSION_KEY);
    if (saved === "true") return "excluded";
    if (saved === "false") return "included";
    return "unset";
  } catch {
    return "unavailable";
  }
}

// This setting is only changed on the unmeasured stats page. Keep its Google
// connection intact. Other site tabs receive the browser's storage event.
export function saveBrowserExclusion(excluded: boolean): boolean {
  try {
    window.localStorage.setItem(ANALYTICS_EXCLUSION_KEY, String(excluded));
    if (excluded) (window as unknown as Record<string, unknown>)[ANALYTICS_DISABLE_KEY] = true;
    return readBrowserExclusion() === (excluded ? "excluded" : "included");
  } catch {
    return false;
  }
}

// A saved false is an explicit choice to resume collection. A refresh or a
// later Google connection must not silently undo it.
export function exclusionAfterReport(): BrowserExclusion {
  const preference = readBrowserExclusion();
  if (preference !== "unset") return preference;
  return saveBrowserExclusion(true) ? "excluded" : "unavailable";
}

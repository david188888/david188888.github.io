import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ANALYTICS_DISABLE_KEY,
  ANALYTICS_EXCLUSION_KEY,
  exclusionAfterReport,
  readBrowserExclusion,
  saveBrowserExclusion,
} from "../browser-exclusion";

function setup(initial: string | null = null) {
  let value = initial;
  const window = {
    localStorage: {
      getItem: vi.fn(() => value),
      setItem: vi.fn((_key: string, next: string) => { value = next; }),
    },
    location: { reload: vi.fn() },
  };
  vi.stubGlobal("window", window);
  return window;
}

afterEach(() => vi.unstubAllGlobals());

describe("browser-local analytics exclusion", () => {
  it("excludes an unset browser once after a successful report without losing the dashboard", () => {
    const window = setup();
    expect(readBrowserExclusion()).toBe("unset");
    expect(window.localStorage.setItem).not.toHaveBeenCalled();
    expect(exclusionAfterReport()).toBe("excluded");
    expect(window.localStorage.setItem).toHaveBeenCalledWith(ANALYTICS_EXCLUSION_KEY, "true");
    expect(window).toHaveProperty(ANALYTICS_DISABLE_KEY, true);
    expect(exclusionAfterReport()).toBe("excluded");
    expect(window.localStorage.setItem).toHaveBeenCalledTimes(1);
    expect(window.location.reload).not.toHaveBeenCalled();
  });

  it("honors manual inclusion across future reads and permits excluding again", () => {
    const window = setup("true");
    expect(exclusionAfterReport()).toBe("excluded");
    expect(window.localStorage.setItem).not.toHaveBeenCalled();
    expect(saveBrowserExclusion(false)).toBe(true);
    expect(exclusionAfterReport()).toBe("included");
    expect(window.localStorage.setItem).toHaveBeenCalledTimes(1);
    expect(saveBrowserExclusion(true)).toBe(true);
    expect(readBrowserExclusion()).toBe("excluded");
    expect(window.location.reload).not.toHaveBeenCalled();
  });

  it("does not claim success on blocked reads, failed writes or silently rejected updates", () => {
    const window = setup();
    window.localStorage.getItem.mockImplementationOnce(() => { throw new Error("blocked"); });
    expect(exclusionAfterReport()).toBe("unavailable");
    expect(window.localStorage.setItem).not.toHaveBeenCalled();
    window.localStorage.setItem.mockImplementationOnce(() => { throw new Error("blocked"); });
    expect(exclusionAfterReport()).toBe("unavailable");
    window.localStorage.setItem.mockImplementationOnce(() => {});
    expect(saveBrowserExclusion(true)).toBe(false);
    expect(window.location.reload).not.toHaveBeenCalled();
  });
});

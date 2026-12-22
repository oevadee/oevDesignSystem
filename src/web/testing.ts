/** What jsdom lacks. For tests only. */

let light = false;
let listeners = new Set<() => void>();

/** A device set to light or dark. Call before `createThemeStore`. */
export function mockDevice(scheme: 'light' | 'dark'): void {
  light = scheme === 'light';
  listeners = new Set();
  window.matchMedia = (() => ({
    get matches() {
      return light;
    },
    addEventListener: (_: string, listener: () => void) => void listeners.add(listener),
  })) as unknown as typeof window.matchMedia;
}

export function changeDevice(scheme: 'light' | 'dark'): void {
  light = scheme === 'light';
  listeners.forEach((listener) => listener());
}

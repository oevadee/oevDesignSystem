import {
  createThemeSync,
  knownThemeChoice,
  paletteFor,
  parseThemeChoice,
  type AccentTheme,
  type Colors,
  type ColorScheme,
  type SettingsCall,
  type ThemeChoice,
  type ThemeStorage,
} from '../../tokens';

import { colorVariables } from './variables';

export type ThemeStoreOptions = {
  /** Where this app keeps the choice in localStorage, such as 'oevfits-web.theme'. */
  storageKey: string;
  /**
   * Where the background colour is kept, for a line in index.html that paints it before the first
   * render, so that a light theme does not flash dark. `<storageKey>-background` when left out.
   * A page rendered on a server uses `themeScript` instead.
   */
  backgroundKey?: string;
  /** CSS variables of the app's own that follow the theme, set together with the library's. */
  variables?: (theme: AccentTheme, scheme: ColorScheme) => Record<`--${string}`, string>;
  /** Calls oevDB. With it the theme belongs to the account, once `setUser` says whose. */
  call?: SettingsCall;
  /** For the log of the app, when the account did not answer. It is tried again by itself. */
  onError?: (error: unknown) => void;
};

export type ThemeState = ThemeChoice & {
  /** The scheme on screen: the choice, or the device's when it is 'system'. */
  scheme: ColorScheme;
  colors: Colors;
};

export type ThemeStore = {
  /** Paints the page. Call once before the first render, so that the first paint has the right colours. */
  apply: () => void;
  /** Changes, saves and paints. */
  set: (change: Partial<ThemeChoice>) => void;
  /** Who is signed in, or null. Call it at the start and on every change. Does nothing without `call`. */
  setUser: (userId: string | null) => void;
  get: () => ThemeState;
  subscribe: (listener: () => void) => () => void;
};

/** What a server renders, where nobody's choice is known: the default theme, as in `web.css`. */
export const serverThemeState: ThemeState = stateOf(parseThemeChoice(null), false);

const serverStore: ThemeStore = {
  apply: () => {},
  set: () => {},
  setUser: () => {},
  get: () => serverThemeState,
  subscribe: () => () => {},
};

function stateOf({ preference, accentTheme }: ThemeChoice, deviceIsLight: boolean): ThemeState {
  const scheme = preference === 'system' ? (deviceIsLight ? 'light' : 'dark') : preference;
  return { preference, accentTheme, scheme, colors: paletteFor(accentTheme, scheme) };
}

/**
 * The theme of a web app: the choice, kept in this browser, as CSS variables on the root element.
 * Follows the device and changes made in other tabs. Make one, outside any component.
 * On a server it stays on the default theme and does nothing.
 */
export function createThemeStore({
  storageKey,
  backgroundKey = `${storageKey}-background`,
  variables,
  call,
  onError,
}: ThemeStoreOptions): ThemeStore {
  if (typeof window === 'undefined') return serverStore;

  const system = window.matchMedia('(prefers-color-scheme: light)');
  const listeners = new Set<() => void>();
  const local: ThemeStorage = {
    read: () => {
      try {
        return JSON.parse(localStorage.getItem(storageKey) ?? 'null');
      } catch {
        return null; // Unreadable: the default theme.
      }
    },
    // Only what was chosen, so that a default never counts as a choice.
    write: (change) => save(storageKey, JSON.stringify({ ...knownThemeChoice(local.read()), ...change })),
  };
  const pendingKey = `${storageKey}-pending`;
  const sync =
    call &&
    createThemeSync({
      local,
      pending: {
        read: () => {
          try {
            return localStorage.getItem(pendingKey);
          } catch {
            return null;
          }
        },
        write: (text) => save(pendingKey, text),
      },
      call,
      onError,
    });
  let state = resolve(parseThemeChoice(local.read()));

  function resolve(choice: ThemeChoice): ThemeState {
    return stateOf(choice, system.matches);
  }

  function save(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Private mode or full: lasts until the page is closed.
    }
  }

  function apply(): void {
    const { accentTheme, scheme, colors } = state;
    const root = document.documentElement;
    root.dataset.scheme = scheme;
    root.style.colorScheme = scheme;
    const all: Record<string, string> = { ...colorVariables(accentTheme, scheme), ...variables?.(accentTheme, scheme) };
    for (const [name, value] of Object.entries(all)) root.style.setProperty(name, value);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors.background);
    save(backgroundKey, colors.background);
  }

  function change(choice: ThemeChoice): void {
    state = resolve(choice);
    apply();
    listeners.forEach((listener) => listener());
  }

  system.addEventListener('change', () => change(state));
  // Changed in another tab. The key is null when that tab cleared everything.
  window.addEventListener('storage', (event) => {
    if (event.key === storageKey || event.key === null) change(parseThemeChoice(local.read()));
  });
  if (sync) {
    sync.subscribe((next) => change({ ...state, ...next }));
    document.addEventListener('visibilitychange', () => void (document.visibilityState === 'visible' && sync.refresh()));
    // A window that was only behind another one was visible all along.
    window.addEventListener('focus', () => void sync.refresh());
    window.addEventListener('online', () => void sync.refresh());
  }

  return {
    apply,
    get: () => state,
    set: (next) => {
      (sync ?? local).write(next);
      change({ ...state, ...next });
    },
    setUser: (userId) => sync?.setUser(userId),
    subscribe: (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}

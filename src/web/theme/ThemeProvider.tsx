'use client';

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';

import type { AccentTheme, ThemePreference } from '../../tokens';

import { serverThemeState, type ThemeState, type ThemeStore } from './store';

/** The same shape as `useTheme()` on the iPhone. */
export type Theme = ThemeState & {
  setPreference: (preference: ThemePreference) => void;
  setAccentTheme: (theme: AccentTheme) => void;
};

const StoreContext = createContext<ThemeStore | null>(null);

export type ThemeProviderProps = {
  children: ReactNode;
  /** From `createThemeStore`, made outside the component. */
  store: ThemeStore;
};

export function ThemeProvider({ children, store }: ThemeProviderProps) {
  return <StoreContext value={store}>{children}</StoreContext>;
}

/** The choice and its colours. Styles should use the CSS variables; this is for settings and drawings. */
export function useTheme(): Theme {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useTheme must be used inside ThemeProvider');
  const state = useSyncExternalStore(store.subscribe, store.get, () => serverThemeState);
  return useMemo(
    () => ({
      ...state,
      setPreference: (preference) => store.set({ preference }),
      setAccentTheme: (accentTheme) => store.set({ accentTheme }),
    }),
    [state, store],
  );
}

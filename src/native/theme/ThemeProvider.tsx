import * as SystemUI from 'expo-system-ui';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AppState, Appearance, useColorScheme } from 'react-native';

import {
  paletteFor,
  parseThemeChoice,
  type AccentTheme,
  type Colors,
  type ColorScheme,
  type ThemeChoice,
  type ThemePreference,
  type ThemeStorage,
} from '../../tokens';

export type Theme = {
  colors: Colors;
  scheme: ColorScheme;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  /** The colour theme: background tint and accent, in both schemes. */
  accentTheme: AccentTheme;
  setAccentTheme: (theme: AccentTheme) => void;
};

const ThemeContext = createContext<Theme | null>(null);

export type ThemeProviderProps = {
  children: ReactNode;
  /** Leave out to start on the defaults and forget the choice at the next start. */
  storage?: ThemeStorage;
};

export function ThemeProvider({ children, storage }: ThemeProviderProps) {
  const [{ preference, accentTheme }, setChoice] = useState(() => parseThemeChoice(storage?.read()));

  // A change that came from another app or device.
  useEffect(() => {
    if (!storage?.subscribe) return;
    const stop = storage.subscribe((change) => setChoice((choice) => ({ ...choice, ...change })));
    // One may have come between the first render and now.
    const now = parseThemeChoice(storage.read());
    setChoice((choice) => (choice.preference === now.preference && choice.accentTheme === now.accentTheme ? choice : now));
    return stop;
  }, [storage]);

  useEffect(() => {
    if (!storage?.refresh) return;
    const { refresh } = storage;
    const appState = AppState.addEventListener('change', (next) => void (next === 'active' && refresh()));
    return () => appState.remove();
  }, [storage]);

  // While we force a scheme, this hook reports the forced one and not the iPhone's, so it only
  // counts in 'system' mode. After a reset to 'auto' it may be stale for a moment; the native
  // change event then corrects it.
  const reported = useColorScheme();
  const scheme: ColorScheme = preference === 'system' ? (reported ?? 'dark') : preference;
  const colors = paletteFor(accentTheme, scheme);

  // Keeps alerts, share sheets and keyboards in step. 'auto' removes the override.
  useLayoutEffect(() => {
    Appearance.setColorScheme(preference === 'system' ? 'auto' : preference);
  }, [preference]);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background).catch((error: unknown) => {
      console.warn('Could not set the root background', error);
    });
  }, [colors.background]);

  const setPreference = useCallback((next: ThemePreference) => {
    setChoice((choice) => ({ ...choice, preference: next }));
    storage?.write({ preference: next });
  }, [storage]);

  const setAccentTheme = useCallback((next: AccentTheme) => {
    setChoice((choice) => ({ ...choice, accentTheme: next }));
    storage?.write({ accentTheme: next });
  }, [storage]);

  const theme = useMemo(
    () => ({ colors, scheme, preference, setPreference, accentTheme, setAccentTheme }),
    [colors, scheme, preference, setPreference, accentTheme, setAccentTheme],
  );

  return <ThemeContext value={theme}>{children}</ThemeContext>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme must be used inside ThemeProvider');
  return theme;
}

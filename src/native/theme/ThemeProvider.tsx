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
import { Appearance, useColorScheme } from 'react-native';

import {
  paletteFor,
  parseThemeChoice,
  type AccentTheme,
  type Colors,
  type ColorScheme,
  type ThemeChoice,
  type ThemePreference,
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

/**
 * Where an app keeps the choice. The library stores nothing itself, so each app keeps its own keys.
 * Pass one object made outside the component, not a new one on each render.
 */
export type ThemeStorage = {
  /** Synchronous, so the first frame has the right colours. Missing or unknown values get the default. */
  read: () => { preference?: unknown; accentTheme?: unknown } | null;
  /** Gets only what changed. */
  write: (change: Partial<ThemeChoice>) => void;
};

export type ThemeProviderProps = {
  children: ReactNode;
  /** Leave out to start on the defaults and forget the choice at the next start. */
  storage?: ThemeStorage;
};

export function ThemeProvider({ children, storage }: ThemeProviderProps) {
  const [{ preference, accentTheme }, setChoice] = useState(() => parseThemeChoice(storage?.read()));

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

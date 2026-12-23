import { accentThemes, DEFAULT_ACCENT_THEME } from './colors';
import type { AccentTheme, SavedTheme, ThemeChoice } from './types';

/** Only what was really chosen and is known here. Anything missing or unknown is left out. */
export function knownThemeChoice(saved: SavedTheme | undefined): Partial<ThemeChoice> {
  const { preference, accentTheme } = saved ?? {};
  return {
    ...(preference === 'dark' || preference === 'light' || preference === 'system' ? { preference } : null),
    ...(typeof accentTheme === 'string' && Object.hasOwn(accentThemes, accentTheme)
      ? { accentTheme: accentTheme as AccentTheme }
      : null),
  };
}

/** A safe choice from whatever was saved: anything missing or unknown gets the default. */
export function parseThemeChoice(saved: SavedTheme | undefined): ThemeChoice {
  return { preference: 'dark', accentTheme: DEFAULT_ACCENT_THEME, ...knownThemeChoice(saved) };
}

import { accentThemes, DEFAULT_ACCENT_THEME } from './colors';
import type { AccentTheme, ThemeChoice } from './types';

/** A safe choice from whatever was saved: anything missing or unknown gets the default. */
export function parseThemeChoice(
  saved: { preference?: unknown; accentTheme?: unknown } | null | undefined,
): ThemeChoice {
  const { preference, accentTheme } = saved ?? {};
  return {
    preference: preference === 'light' || preference === 'system' ? preference : 'dark',
    accentTheme:
      typeof accentTheme === 'string' && Object.hasOwn(accentThemes, accentTheme)
        ? (accentTheme as AccentTheme)
        : DEFAULT_ACCENT_THEME,
  };
}

import { getAppIconName, setAlternateAppIcon, supportsAlternateIcons } from 'expo-alternate-app-icons';

import { DEFAULT_ACCENT_THEME, type AccentTheme } from '../../tokens';

/**
 * The name of the home screen icon for a color theme. The default theme has the app's own icon (null). Every other
 * theme has an icon in app.json under `expo-alternate-app-icons`, such as 'HotPink' for `hotPink`.
 */
export function appIconFor(theme: AccentTheme): string | null {
  return theme === DEFAULT_ACCENT_THEME ? null : theme.charAt(0).toUpperCase() + theme.slice(1);
}

/** Switches the icon when it differs. iOS then shows its own "You have changed the icon" alert. */
export async function syncAppIcon(theme: AccentTheme): Promise<void> {
  if (!supportsAlternateIcons) return;
  const wanted = appIconFor(theme);
  if (getAppIconName() === wanted) return;
  try {
    await setAlternateAppIcon(wanted);
  } catch (error) {
    console.warn('Could not change the app icon', error);
  }
}

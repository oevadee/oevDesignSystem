import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useTheme } from '../theme';

import { syncAppIcon } from './icon';

/**
 * Keeps the home screen icon on the color theme, also when the theme came from another app. Goes once inside
 * `ThemeProvider`. iOS lets an app change only its own icon, and only while it is open, so the others follow when they
 * are opened.
 */
export function AppIcon() {
  const { accentTheme } = useTheme();
  useEffect(() => {
    if (AppState.currentState === 'active') void syncAppIcon(accentTheme);
    const appState = AppState.addEventListener('change', (next) => void (next === 'active' && syncAppIcon(accentTheme)));
    return () => appState.remove();
  }, [accentTheme]);
  return null;
}

import { DarkTheme, DefaultTheme, type Stack } from 'expo-router';
import { useMemo, type ComponentProps } from 'react';

import { useTheme } from '../theme';

type Options = Extract<ComponentProps<typeof Stack>['screenOptions'], object>;

/**
 * `screenOptions` for every `Stack`. It sets no header background: any colour there would replace the
 * glass, and push the content down from under it.
 */
export function useHeaderOptions() {
  const { colors } = useTheme();
  return {
    headerTintColor: colors.text,
    headerBackButtonDisplayMode: 'minimal',
    contentStyle: { backgroundColor: colors.background },
  } satisfies Options;
}

/** The value for the `ThemeProvider` of `expo-router`, around the root `Stack`. */
export function useNavigationTheme(): typeof DarkTheme {
  const { colors, scheme } = useTheme();
  return useMemo(() => {
    const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        primary: colors.accentText,
        background: colors.background,
        card: colors.background,
        text: colors.text,
        border: colors.line,
        notification: colors.danger,
      },
    };
  }, [colors, scheme]);
}

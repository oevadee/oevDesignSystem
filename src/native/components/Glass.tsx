import { GlassView } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { palettes, useTheme, type ColorScheme } from '../theme';

import { useReduceTransparency } from './accessibility';

export type GlassProps = {
  children: ReactNode;
  /** Colours the glass, for the one main action. */
  accent?: boolean;
  /** Lets the glass react to a finger. Only for something that can be pressed. */
  interactive?: boolean;
  /** Only for a screen that is always dark or light, such as a camera. It takes the neutral `palettes[scheme]`. */
  scheme?: ColorScheme;
  /** Set the corners here. Never an `opacity`: iOS then stops drawing the glass. */
  style?: StyleProp<ViewStyle>;
};

/**
 * Liquid Glass, for something that floats over a picture or a list. Never for a card.
 * With Reduce Transparency on, it is a plain fill.
 */
export function Glass({ children, accent = false, interactive = false, scheme, style }: GlassProps) {
  const theme = useTheme();
  const colors = scheme ? palettes[scheme] : theme.colors;
  const solid = useReduceTransparency();
  if (solid) {
    return <View style={[{ backgroundColor: accent ? colors.accent : colors.surface }, style]}>{children}</View>;
  }
  return (
    <GlassView
      colorScheme={scheme ?? theme.scheme}
      tintColor={accent ? colors.accent : undefined}
      isInteractive={interactive}
      style={style}
    >
      {children}
    </GlassView>
  );
}

import type { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { spacing, useTheme } from '../theme';

import { Button, type ButtonProps } from './Button';
import { ErrorText } from './ErrorText';
import { Screen } from './Screen';

export type FooterAction = Pick<ButtonProps, 'label' | 'onPress' | 'icon' | 'loading' | 'disabled' | 'accessibilityHint'> & {
  /** The main one. The others are `secondary`. */
  primary?: boolean;
};

export type FooterScreenProps = {
  children: ReactNode;
  /** One or two. The main one last. */
  actions: readonly FooterAction[];
  error?: string | null;
};

/** Above this text size, two labels no longer fit next to each other. */
const STACK_ABOVE = 1.3;
/** The footer never scrolls, so unlimited text would leave no room for the form. */
const MAX_LABEL_SCALE = 1.5;

/** A long form whose buttons stay in reach, below what scrolls. */
export function FooterScreen({ children, actions, error }: FooterScreenProps) {
  const { colors } = useTheme();
  const isStacked = useWindowDimensions().fontScale > STACK_ABOVE;
  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <Screen scroll style={styles.content}>{children}</Screen>
      <SafeAreaView edges={['bottom']} style={[styles.footer, { borderColor: colors.line }]}>
        <ErrorText>{error}</ErrorText>
        <View testID="footer-actions" style={[styles.buttons, isStacked ? styles.stacked : styles.row]}>
          {(isStacked ? [...actions].reverse() : actions).map(({ primary = false, ...action }) => (
            <Button
              key={action.label}
              {...action}
              variant={primary ? 'primary' : 'secondary'}
              maxFontSizeMultiplier={MAX_LABEL_SCALE}
              style={isStacked ? undefined : styles.inRow}
            />
          ))}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { gap: spacing.lg },
  footer: { gap: spacing.sm, paddingHorizontal: spacing.md, paddingTop: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth },
  buttons: { gap: spacing.sm, paddingBottom: spacing.sm },
  row: { flexDirection: 'row' },
  stacked: { flexDirection: 'column' },
  // Each gets the room its label needs, plus an equal part of what is left.
  inRow: { flexGrow: 1, flexShrink: 1 },
});

import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { spacing, useTheme } from '../theme';

import { Text } from './Text';

/** While a screen or card loads. When it fails, show an `EmptyState` with a retry action instead. */
export function Loading({ label = 'Loading…' }: { label?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.line} accessible accessibilityRole="progressbar" accessibilityLabel={label}>
      <ActivityIndicator color={colors.accentText} />
      <Text color="textMuted">{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.md },
});

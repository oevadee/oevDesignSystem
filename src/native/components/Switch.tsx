import { StyleSheet, Switch as NativeSwitch, View } from 'react-native';

import { minTouch, spacing, useTheme } from '../theme';

import { Text } from './Text';

export type SwitchProps = {
  label: string;
  /** A quieter line below the label. */
  note?: string | null;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  /** Only when `label` alone is unclear out of context. */
  accessibilityLabel?: string;
};

/** An on/off switch with its words beside it, as a row in a card. */
export function Switch({ label, note, value, onChange, disabled = false, accessibilityLabel = label }: SwitchProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      {/* The switch says the same. */}
      <View style={styles.words} accessibilityElementsHidden>
        <Text>{label}</Text>
        {note ? (
          <Text variant="caption" color="textMuted">
            {note}
          </Text>
        ) : null}
      </View>
      <NativeSwitch
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={note ?? undefined}
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        trackColor={{ true: colors.accent, false: colors.line }}
        ios_backgroundColor={colors.line}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: minTouch },
  words: { flex: 1 },
});

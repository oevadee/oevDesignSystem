import { StyleSheet, View } from 'react-native';

import { minTouch, spacing, useTheme } from '../theme';

import { ErrorText } from './ErrorText';
import { Text } from './Text';
import { ThemedInput, type ThemedInputProps } from './ThemedInput';

export type TextFieldProps = ThemedInputProps & {
  /** Shown above the box. Without it, pass `accessibilityLabel`. */
  label?: string;
  /** A hint below the box. */
  note?: string | null;
  /** What is wrong, below the box in place of the note. */
  error?: string | null;
};

/** A one-line text box. No autocorrect: it is mostly for names and handles. Its outline shows on a card too. */
export function TextField({ label, note, error, style, ...props }: TextFieldProps) {
  const { colors } = useTheme();
  const box = (
    <ThemedInput
      autoCapitalize="none"
      autoCorrect={false}
      spellCheck={false}
      accessibilityLabel={label}
      accessibilityHint={note ?? undefined}
      accessibilityState={{ disabled: props.editable === false }}
      {...props}
      style={[
        styles.input,
        { backgroundColor: colors.background, borderColor: error ? colors.danger : colors.line },
        style,
      ]}
    />
  );
  if (!label && !note && !error) return box;
  return (
    <View style={styles.field}>
      {label ? (
        <Text variant="caption" color="textMuted">
          {label}
        </Text>
      ) : null}
      {box}
      {note && !error ? (
        <Text variant="caption" color="textMuted">
          {note}
        </Text>
      ) : null}
      <ErrorText>{error}</ErrorText>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  input: { minHeight: minTouch, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: 1 },
});

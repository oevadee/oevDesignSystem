import { Children, isValidElement, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { minTouch, spacing, useTheme } from '../theme';

import { Text } from './Text';

/** The rows of a card, with a hairline between them. Give each a `key`. */
export function Rows({ children }: { children: ReactNode }) {
  const rows = Children.toArray(children);
  if (rows.length === 0) return null; // Or the card has a gap for nothing.
  return (
    <View>
      {rows.map((row, index) => (
        <RowPlace key={isValidElement(row) ? row.key : index} isFirst={index === 0}>{row}</RowPlace>
      ))}
    </View>
  );
}

/** One row with the line above it, for a list that draws its own, such as `renderItem` of a `FlatList`. */
export function RowPlace({ isFirst, children }: { isFirst: boolean; children: ReactNode }) {
  const { colors } = useTheme();
  return <View style={[styles.place, !isFirst && [styles.next, { borderColor: colors.line }]]}>{children}</View>;
}

export type RowProps = {
  title: string;
  /** Muted, below the title, each on its own line. Join the details of one line with ` · `. Empty ones are left out. */
  lines?: readonly (string | false | null | undefined)[];
  /** Before the words, such as an `Avatar` of 44. */
  picture?: ReactNode;
  /** Opens what the row is about. */
  onPress?: () => void;
  /** What VoiceOver says, when that is not the title and the lines. */
  label?: string;
  /** For a row that shows more below it when pressed: whether it does now. */
  isExpanded?: boolean;
  /** What pressing it does, when that is not opening it, such as 'Move or delete'. */
  hint?: string;
  /** After the words, such as a value. Also buttons, for a row that opens nothing. */
  children?: ReactNode;
  /** Buttons beside a row that opens something. They are not part of what opens it. */
  actions?: ReactNode;
};

/** One thing in a list: its name, the details, and what can be done with it. */
export function Row({ title, lines = [], picture, onPress, label, isExpanded, hint, children, actions }: RowProps) {
  const shown = lines.filter((line) => !!line);
  const content = (
    <>
      {picture}
      <View style={styles.words}>
        <Text>{title}</Text>
        {shown.map((line, index) => (
          <Text key={index} variant="caption" color="textMuted">{line}</Text>
        ))}
      </View>
      {children}
    </>
  );
  if (!onPress) return <View style={styles.row}>{content}{actions}</View>;
  const main = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? [title, ...shown].join(', ')}
      accessibilityHint={hint}
      accessibilityState={{ expanded: isExpanded }}
      onPress={onPress}
      style={({ pressed }) => [styles.row, actions ? styles.main : null, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
  return actions ? <View style={styles.beside}>{main}{actions}</View> : main;
}

const styles = StyleSheet.create({
  place: { paddingVertical: spacing.xs },
  next: { borderTopWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: minTouch, paddingVertical: spacing.xs },
  main: { flex: 1 },
  beside: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  pressed: { opacity: 0.7 },
  words: { flex: 1, gap: 2 },
});

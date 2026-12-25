import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius, spacing, useTheme } from '../theme';

import { Text } from './Text';

export type CardProps = {
  title?: string;
  /** An outline SF Symbol beside the title, on a square in the theme colour. */
  icon?: string;
  /** At the end of the title row, such as a `quiet` button. */
  action?: ReactNode;
  /** Makes the whole card open something. Then nothing in it can be pressed by itself. */
  onPress?: () => void;
  /** What VoiceOver says for a card that opens something, when that is not the words in it. */
  accessibilityLabel?: string;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** A group of things on the surface colour, with an optional title row. */
export function Card({ title, icon, action, onPress, accessibilityLabel, children, style }: CardProps) {
  const { colors } = useTheme();
  const look = [styles.card, { backgroundColor: colors.surface }, style];
  const content = (
    <>
      {title || icon || action ? (
        <View style={styles.head}>
          {icon ? (
            <View style={[styles.badge, { backgroundColor: colors.accentSoft }]}>
              <Image source={`sf:${icon}`} tintColor={colors.accentText} style={styles.icon} />
            </View>
          ) : null}
          <Text variant="heading" style={styles.title}>{title}</Text>
          {action}
        </View>
      ) : null}
      {children}
    </>
  );
  if (!onPress) return <View style={look}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [look, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, borderCurve: 'continuous', padding: spacing.md, gap: spacing.md },
  pressed: { opacity: 0.7 },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 4 },
  badge: { width: 34, height: 34, borderRadius: radius.md - 2, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  icon: { width: 19, height: 19 },
  title: { flex: 1, fontSize: 18, fontWeight: '700' },
});

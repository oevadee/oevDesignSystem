import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { minTouch, radius, useTheme } from '../theme';

export type HeaderButtonProps = {
  /** An outline SF Symbol, such as 'heart'. */
  icon: string;
  /** What VoiceOver says, with the news in it: 'Activity, 2 new'. */
  label: string;
  /** A dot when something is new. */
  hasNews?: boolean;
  onPress: () => void;
};

/** The `action` of a `TabStack`, left of the profile. Plain, as iOS puts both on glass. */
export function HeaderButton({ icon, label, hasNews = false, onPress }: HeaderButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Image source={`sf:${icon}`} tintColor={colors.text} contentFit="contain" style={styles.icon} />
      {hasNews ? <View testID="news" style={[styles.dot, { backgroundColor: colors.danger }]} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: minTouch, height: minTouch, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  icon: { width: 26, height: 22 },
  dot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: radius.full },
});

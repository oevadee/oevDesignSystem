import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { minTouch, radius, spacing, useTheme } from '../theme';

import { Glass } from './Glass';
import { Text } from './Text';

export type IconButtonProps = {
  /** An SF Symbol, such as 'xmark'. */
  icon: string;
  /** What VoiceOver says. Also shown below the button with `showLabel`. */
  label: string;
  /** A shorter word under the button, when `label` is too long to show. */
  caption?: string;
  showLabel?: boolean;
  onPress: () => void;
  size?: number;
  /** Glass, for a button that lies over a picture or a list. */
  floating?: boolean;
  disabled?: boolean;
  danger?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** A round button with an icon, and optionally a small word below it. */
export function IconButton({
  icon,
  label,
  caption,
  showLabel = false,
  onPress,
  size = 56,
  floating = false,
  disabled = false,
  danger = false,
  accessibilityHint,
  style,
  testID,
}: IconButtonProps) {
  const { colors } = useTheme();
  const tint = danger ? colors.danger : colors.text;
  const press = () => {
    Haptics.selectionAsync().catch(() => {});
    onPress();
  };
  const side = Math.max(size, minTouch);
  // iOS stops drawing glass that is faded, so a disabled button has none, and a press fades only what is on it.
  const glass = floating && !disabled;
  const button = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={press}
      testID={testID}
      style={({ pressed }) => [
        styles.button,
        { width: side, height: side },
        glass
          ? [styles.onGlass, pressed && styles.pressed]
          : { backgroundColor: colors.surface, borderColor: colors.line, opacity: disabled ? 0.4 : pressed ? 0.7 : 1 },
      ]}
    >
      <Image source={`sf:${icon}`} tintColor={tint} style={styles.icon} />
    </Pressable>
  );
  return (
    <View style={[styles.box, style]}>
      {glass ? (
        <Glass interactive style={styles.glass}>
          {button}
        </Glass>
      ) : (
        button
      )}
      {showLabel ? (
        <Text
          variant="caption"
          color={danger ? 'danger' : 'textMuted'}
          accessibilityElementsHidden
          importantForAccessibility="no"
          maxFontSizeMultiplier={1.4}
          numberOfLines={1}
          style={styles.caption}
        >
          {caption ?? label}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: spacing.xs },
  button: {
    borderRadius: radius.full,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onGlass: { flexGrow: 1, borderColor: 'transparent' },
  pressed: { opacity: 0.7 },
  glass: { borderRadius: radius.full },
  icon: { width: 22, height: 22 },
  caption: { fontWeight: '600', fontSize: 11 },
});

import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { personLines, type Person } from '../../tokens';
import { minTouch, radius, useTheme } from '../theme';

import { Avatar } from './Avatar';

export type ProfileButtonProps = {
  /** Null or undefined when signed out or not known yet: a plain symbol. */
  person?: Person | null;
  /** Shows a dot. Why, for VoiceOver, such as 'cloud sync needs you'. */
  attention?: string | null;
  /** Opens the profile. */
  onPress: () => void;
};

/** The way to the profile, top right on every tab. `TabStack` of `oev-design-system/navigation` places it. */
export function ProfileButton({ person, attention, onPress }: ProfileButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={attention ? `Profile, ${attention}` : 'Profile'}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      {person ? (
        <Avatar name={personLines(person).title} url={person.pictureUrl} cacheKey={person.pictureKey} seed={person.id} size={28} />
      ) : (
        <Image source="sf:person.crop.circle" tintColor={colors.text} style={styles.icon} />
      )}
      {attention ? <View style={[styles.dot, { backgroundColor: colors.danger }]} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: minTouch, height: minTouch, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  icon: { width: 24, height: 24 },
  dot: { position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderRadius: radius.full },
});

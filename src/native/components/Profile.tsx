import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { ActionSheetIOS, Pressable, StyleSheet, View } from 'react-native';

import { personLines, type Person } from '../../tokens';
import { minTouch, radius, spacing, useTheme } from '../theme';

import { Avatar } from './Avatar';
import { Button } from './Button';
import { ErrorText } from './ErrorText';
import { Screen } from './Screen';
import { SettingsCard } from './SettingsCard';
import { Text } from './Text';

export type ProfileStat = {
  /** One or two words, such as 'Pieces'. */
  label: string;
  /** Null while it loads. */
  value: string | number | null;
};

export type ProfilePhoto = {
  /** The person chose where the new picture comes from. */
  onPick: (from: 'camera' | 'library') => void;
  onRemove: () => void;
  busy?: boolean;
  /** What went wrong, in words. */
  problem?: string | null;
};

export type ProfileProps = {
  /** Null when signed out. Undefined when it was never loaded, as on a first start without a connection. */
  person: Person | null | undefined;
  /** What signing in brings, for somebody who is signed out. */
  signInNote?: string;
  /** Leave out in a build without accounts. */
  onSignIn?: () => void;
  /** Three numbers that say something about this person in this app. */
  stats?: readonly ProfileStat[];
  /** Leave out while the app cannot keep a picture. */
  photo?: ProfilePhoto;
  /** A `ProfileForm`, for somebody without a username. It shows in place of the picture until there is one. */
  form?: ReactNode;
  /** The cards that only this app has, between the person and Settings. */
  children?: ReactNode;
  onOpenSettings: () => void;
  /** Shows a dot on Settings. Why, for VoiceOver, such as 'cloud sync needs you'. */
  attention?: string | null;
};

/** The profile screen of every app: who you are, a few numbers, and the way into Settings. */
export function Profile({
  person, signInNote, onSignIn, stats, photo, form, children, onOpenSettings, attention,
}: ProfileProps) {
  return (
    <Screen scroll style={styles.content}>
      {person ? (
        form && !person.username ? (
          <SettingsCard title="Your profile" icon="person.crop.circle">
            <Text color="textMuted">Pick a name and a username. They are the same in every oev app.</Text>
            {form}
          </SettingsCard>
        ) : (
          <PersonCard person={person} stats={stats} photo={photo} />
        )
      ) : person === undefined ? (
        <Text color="textMuted">Your profile loads when you are online.</Text>
      ) : onSignIn ? (
        <SettingsCard title="Your profile" icon="person.crop.circle">
          {signInNote ? <Text color="textMuted">{signInNote}</Text> : null}
          <Button label="Sign in" variant="secondary" onPress={onSignIn} />
        </SettingsCard>
      ) : null}
      {children}
      <SettingsRow attention={attention} onPress={onOpenSettings} />
    </Screen>
  );
}

function PersonCard({ person, stats = [], photo }: { person: Person } & Pick<ProfileProps, 'stats' | 'photo'>) {
  const { colors } = useTheme();
  const { title, subtitle } = personLines(person);
  const choose = () =>
    ActionSheetIOS.showActionSheetWithOptions(
      { options: ['Take photo', 'Choose from library', 'Cancel'], cancelButtonIndex: 2 },
      (index) => {
        if (index === 0) photo?.onPick('camera');
        else if (index === 1) photo?.onPick('library');
      },
    );
  return (
    <View style={[styles.person, { backgroundColor: colors.surface }]}>
      <View style={[styles.ring, { borderColor: colors.accent }]}>
        <Avatar name={title} url={person.pictureUrl} cacheKey={person.pictureKey} seed={person.id} size={96} />
      </View>
      <View style={styles.names} accessible>
        <Text variant="heading" style={styles.centered}>{title}</Text>
        {subtitle ? <Text color="textMuted">{subtitle}</Text> : null}
      </View>
      {stats.length > 0 ? (
        <View style={styles.stats}>
          {stats.map(({ label, value }) => (
            <View
              key={label}
              accessible
              accessibilityLabel={`${label}: ${value ?? 'loading'}`}
              style={[styles.stat, { backgroundColor: colors.accentSoft }]}
            >
              <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.value, { color: colors.accentText }]}>{value ?? '–'}</Text>
              <Text variant="caption" color="textMuted" style={styles.centered}>{label}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {photo ? (
        <View style={styles.buttons}>
          <Button
            label={person.pictureUrl ? 'Change photo' : 'Add photo'}
            variant="soft"
            icon="camera"
            loading={photo.busy}
            onPress={choose}
          />
          {person.pictureUrl ? (
            <Button label="Remove photo" variant="quiet" disabled={photo.busy} onPress={photo.onRemove} />
          ) : null}
          <ErrorText>{photo.problem}</ErrorText>
        </View>
      ) : null}
    </View>
  );
}

function SettingsRow({ attention, onPress }: { attention?: string | null; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={attention ? `Settings, ${attention}` : 'Settings'}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { backgroundColor: colors.surface }, pressed && styles.pressed]}
    >
      <View style={[styles.badge, { backgroundColor: colors.accentSoft }]}>
        <Image source="sf:gearshape" tintColor={colors.accentText} style={styles.icon} />
      </View>
      <Text style={styles.rowLabel}>Settings</Text>
      {attention ? <View style={[styles.dot, { backgroundColor: colors.danger }]} /> : null}
      <Image source="sf:chevron.right" tintColor={colors.textMuted} style={styles.chevron} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg },
  person: { alignItems: 'center', gap: spacing.md, padding: spacing.lg, borderRadius: radius.xl, borderCurve: 'continuous' },
  ring: { padding: 3, borderWidth: 2, borderRadius: radius.full },
  names: { alignItems: 'center', gap: spacing.xs },
  centered: { textAlign: 'center' },
  stats: { flexDirection: 'row', alignSelf: 'stretch', gap: spacing.sm },
  stat: {
    flex: 1, alignItems: 'center', gap: 2, paddingVertical: spacing.sm + 4, paddingHorizontal: spacing.xs,
    borderRadius: radius.md, borderCurve: 'continuous',
  },
  value: { fontSize: 22, lineHeight: 28, fontWeight: '800' },
  buttons: { alignSelf: 'stretch', gap: spacing.sm },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: minTouch, padding: spacing.md,
    borderRadius: radius.lg, borderCurve: 'continuous',
  },
  pressed: { opacity: 0.6 },
  badge: { width: 34, height: 34, borderRadius: radius.md - 2, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  icon: { width: 19, height: 19 },
  rowLabel: { flex: 1, fontWeight: '600' },
  dot: { width: 8, height: 8, borderRadius: radius.full },
  chevron: { width: 14, height: 14 },
});

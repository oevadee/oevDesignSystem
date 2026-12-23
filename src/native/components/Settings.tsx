import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { AccentThemePicker } from '../theme/AccentThemePicker';
import { spacing, useTheme, type ThemePreference } from '../theme';

import { Button } from './Button';
import { Screen } from './Screen';
import { Segmented } from './Segmented';
import { SettingsCard } from './SettingsCard';
import { Text } from './Text';

const LOOKS: readonly { value: ThemePreference; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'System' },
];

export type SettingsAccount = {
  /** Null when nobody is signed in. */
  email: string | null;
  /** What signing in brings, for somebody who is signed out. */
  signInNote?: string;
  onSignIn?: () => void;
  onSignOut?: () => void;
  /** Ask first, with `confirmDeleteAccount` or a screen of the app's own. */
  onDelete?: () => void;
  /** While signing out or deleting. */
  busy?: 'signing-out' | 'deleting' | null;
  /** What went wrong, in words. */
  problem?: string | null;
  /** The app's own lines below the email, such as when it last synced. */
  children?: ReactNode;
};

export type SettingsProps = {
  /** Name, username and picture. A `SettingsCard`, or nothing. */
  profile?: ReactNode;
  /** The cards that only this app has. */
  children?: ReactNode;
  /** Export, backup and the like. A `SettingsCard`, or nothing. */
  data?: ReactNode;
  /** Leave out in a build without accounts. */
  account?: SettingsAccount;
  /** The last line, such as 'oevFits 0.5.0'. */
  version?: string;
};

/** The settings screen of every app, in one order: profile, look, the app's own cards, data, account. */
export function Settings({ profile, children, data, account, version }: SettingsProps) {
  return (
    <Screen scroll style={styles.content}>
      {profile}
      <LookCard isShared={account?.email != null} />
      {children}
      {data}
      {account ? <AccountCard {...account} /> : null}
      {version ? (
        <Text variant="caption" color="textMuted" style={styles.version}>
          {version}
        </Text>
      ) : null}
    </Screen>
  );
}

function LookCard({ isShared }: { isShared: boolean }) {
  const { preference, setPreference } = useTheme();
  return (
    <SettingsCard title="Look" icon="paintpalette">
      <AccentThemePicker />
      <Segmented label="Appearance" options={LOOKS} value={preference} onChange={setPreference} />
      {isShared ? (
        <Text variant="caption" color="textMuted">
          The same in every oev app you sign in to.
        </Text>
      ) : null}
    </SettingsCard>
  );
}

function AccountCard({
  email, signInNote, onSignIn, onSignOut, onDelete, busy = null, problem, children,
}: SettingsAccount) {
  const isIn = email !== null;
  return (
    <SettingsCard title="Account" icon="person.crop.circle">
      {isIn ? <Text>{email}</Text> : signInNote ? <Text color="textMuted">{signInNote}</Text> : null}
      {children}
      {problem ? (
        <Text color="danger" accessibilityRole="alert">
          {problem}
        </Text>
      ) : null}
      {!isIn && onSignIn ? <Button label="Sign in" variant="secondary" onPress={onSignIn} /> : null}
      {isIn && onSignOut ? (
        <Button label="Sign out" variant="secondary" loading={busy === 'signing-out'} disabled={busy === 'deleting'} onPress={onSignOut} />
      ) : null}
      {isIn && onDelete ? (
        <Button label="Delete account" variant="danger" loading={busy === 'deleting'} disabled={busy === 'signing-out'} onPress={onDelete} />
      ) : null}
    </SettingsCard>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  version: { textAlign: 'center' },
});

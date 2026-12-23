'use client';

import type { ReactNode } from 'react';

import type { ThemePreference } from '../../tokens';
import { useTheme } from '../theme/ThemeProvider';

import { AccentThemePicker } from './AccentThemePicker';
import { Button } from './Button';
import { Card } from './Card';
import { Segmented } from './Segmented';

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
  /** Ask first, with a `ConfirmDialog` or a page of the app's own. */
  onDelete?: () => void;
  /** While signing out or deleting. */
  busy?: 'signing-out' | 'deleting' | null;
  /** What went wrong, in words. */
  problem?: string | null;
  /** The app's own lines below the email, such as when it last synced. */
  children?: ReactNode;
};

export type SettingsProps = {
  /** Name, username and picture. A `Card`, or nothing. */
  profile?: ReactNode;
  /** The cards that only this app has. */
  children?: ReactNode;
  /** Export, backup and the like. A `Card`, or nothing. */
  data?: ReactNode;
  /** Leave out in a build without accounts. */
  account?: SettingsAccount;
  /** The last line, such as 'oevFits 0.5.0'. */
  version?: string;
};

/** The settings of every app below the page's title, in one order: profile, look, the app's own cards, data, account. */
export function Settings({ profile, children, data, account, version }: SettingsProps) {
  return (
    <div className="oev-settings">
      {profile}
      <LookCard isShared={account?.email != null} />
      {children}
      {data}
      {account ? <AccountCard {...account} /> : null}
      {version ? <p className="oev-note oev-settings-version">{version}</p> : null}
    </div>
  );
}

function LookCard({ isShared }: { isShared: boolean }) {
  const { preference, setPreference } = useTheme();
  return (
    <Card title="Look">
      <AccentThemePicker />
      <Segmented label="Appearance" options={LOOKS} value={preference} onChange={setPreference} />
      {isShared ? <p className="oev-note">The same in every oev app you sign in to.</p> : null}
    </Card>
  );
}

function AccountCard({
  email, signInNote, onSignIn, onSignOut, onDelete, busy = null, problem, children,
}: SettingsAccount) {
  const isIn = email !== null;
  return (
    <Card title="Account">
      {isIn ? <span>{email}</span> : signInNote ? <p className="oev-muted">{signInNote}</p> : null}
      {children}
      {problem ? <p role="alert" className="oev-error">{problem}</p> : null}
      <div className="oev-settings-actions">
        {!isIn && onSignIn ? <Button label="Sign in" variant="secondary" onPress={onSignIn} /> : null}
        {isIn && onSignOut ? (
          <Button label="Sign out" variant="secondary" loading={busy === 'signing-out'} disabled={busy === 'deleting'} onPress={onSignOut} />
        ) : null}
        {isIn && onDelete ? (
          <Button label="Delete account" variant="danger" loading={busy === 'deleting'} disabled={busy === 'signing-out'} onPress={onDelete} />
        ) : null}
      </div>
    </Card>
  );
}

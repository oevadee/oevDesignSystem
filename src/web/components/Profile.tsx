'use client';

import { useRef, type ReactNode } from 'react';

import { personLines, type Person } from '../../tokens';

import { Avatar } from './Avatar';
import { Button } from './Button';
import { Card } from './Card';

export type ProfileStat = {
  /** One or two words, such as 'Pieces'. */
  label: string;
  /** Null while it loads. */
  value: string | number | null;
};

export type ProfilePhoto = {
  /** The person chose this file as the new picture. */
  onPick: (file: File) => void;
  onRemove: () => void;
  busy?: boolean;
  /** What went wrong, in words. */
  problem?: string | null;
};

export type ProfileProps = {
  /** Null when signed out. Undefined when it could not be loaded yet. */
  person: Person | null | undefined;
  /** What signing in brings, for somebody who is signed out. */
  signInNote?: string;
  /** Leave out where everybody is signed in. */
  onSignIn?: () => void;
  /** Three numbers that say something about this person in this app. */
  stats?: readonly ProfileStat[];
  /** Leave out while the app cannot keep a picture. */
  photo?: ProfilePhoto;
  /** A `ProfileForm`, for somebody without a username. It shows in place of the picture until there is one. */
  form?: ReactNode;
};

/** Who you are and a few numbers: the top of the page "Profile and settings" of every app, above `Settings`. */
export function Profile({ person, signInNote, onSignIn, stats, photo, form }: ProfileProps) {
  if (person === undefined) return <p className="oev-muted">Your profile loads when you are online.</p>;
  if (person === null) {
    if (!onSignIn) return null;
    return (
      <Card title="Your profile">
        {signInNote ? <p className="oev-muted">{signInNote}</p> : null}
        <div className="oev-settings-actions">
          <Button label="Sign in" variant="secondary" onPress={onSignIn} />
        </div>
      </Card>
    );
  }
  if (form && !person.username) {
    return (
      <Card title="Your profile">
        <p className="oev-muted">Pick a name and a username. They are the same in every oev app.</p>
        {form}
      </Card>
    );
  }
  return <PersonCard person={person} stats={stats} photo={photo} />;
}

function PersonCard({ person, stats = [], photo }: { person: Person } & Pick<ProfileProps, 'stats' | 'photo'>) {
  const file = useRef<HTMLInputElement>(null);
  const { title, subtitle } = personLines(person);
  return (
    <section className="oev-card oev-profile">
      <span className="oev-profile-ring">
        <Avatar name={title} url={person.pictureUrl} seed={person.id} size={96} />
      </span>
      <div className="oev-profile-names">
        <h2 className="oev-heading">{title}</h2>
        {subtitle ? <p className="oev-muted">{subtitle}</p> : null}
      </div>
      {stats.length > 0 ? (
        <dl className="oev-stats">
          {stats.map(({ label, value }) => (
            <div key={label} className="oev-stat">
              <dt className="oev-note">{label}</dt>
              <dd className="oev-stat-value">{value ?? <span aria-label="loading">–</span>}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {photo ? (
        <div className="oev-profile-actions">
          <input
            ref={file}
            type="file"
            accept="image/*"
            hidden
            aria-label="Photo"
            onChange={(event) => {
              const picked = event.target.files?.[0];
              event.target.value = ''; // So that the same file can be picked again.
              if (picked) photo.onPick(picked);
            }}
          />
          <Button
            label={person.pictureUrl ? 'Change photo' : 'Add photo'}
            variant="soft"
            loading={photo.busy}
            onPress={() => file.current?.click()}
          />
          {person.pictureUrl ? (
            <Button label="Remove photo" variant="quiet" disabled={photo.busy} onPress={photo.onRemove} />
          ) : null}
        </div>
      ) : null}
      {photo?.problem ? <p role="alert" className="oev-error">{photo.problem}</p> : null}
    </section>
  );
}

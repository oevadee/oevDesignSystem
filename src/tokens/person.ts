import { accentThemes } from './colors';
import type { AccentTheme } from './types';

/** Who a profile is of, in the same shape for every app. */
export type Person = {
  /** Never changes. Picks the colour behind the letter, so it is the same in every app. */
  id: string;
  /** Null when never given. */
  name: string | null;
  /** Without the @. Null when never chosen. */
  username: string | null;
  pictureUrl?: string | null;
  /** Names the picture on this device, for a link that changes, such as its path in the storage. */
  pictureKey?: string;
};

/** In this order for good: changing it gives people another colour. */
const HUES: AccentTheme[] = ['tangerine', 'cyberAqua', 'hotPink', 'sunshine', 'cobalt', 'electricLime', 'ultraviolet'];

/** What stands in for a missing picture: the first letter, on a colour of its own. */
export function avatarLook(name: string, seed: string): { letter: string; background: string; ink: string } {
  const hue = HUES[[...seed].reduce((sum, char) => sum + char.charCodeAt(0), 0) % HUES.length]!;
  return {
    letter: [...name.replace(/^@/, '')][0]?.toUpperCase() ?? '',
    background: accentThemes[hue].dark.accent,
    ink: accentThemes.ultraviolet.dark.background,
  };
}

/** The big line and the quiet one below it. Without a name, the username is the big one. */
export function personLines({ name, username }: Pick<Person, 'name' | 'username'>): { title: string; subtitle: string | null } {
  const handle = username ? `@${username}` : null;
  return name ? { title: name, subtitle: handle } : { title: handle ?? '', subtitle: null };
}

/** What `save_profile` of oevDB answers, and `offline` or `unavailable` when there was no answer. */
export type SaveProfileResult = 'ok' | 'taken' | 'bad-username' | 'bad-name' | 'offline' | 'unavailable';

/** As the database keeps it: lowercase, without spaces around it or a leading @. */
export const cleanUsername = (typed: string): string => typed.trim().replace(/^@+/, '').toLowerCase();

const BAD_USERNAME = 'Use 3 to 20 letters a to z, digits, dots or underscores.';
const BAD_NAME = 'Enter a name of up to 40 characters.';

/** What is wrong with it, or null. The same rule as in oevDB. */
export const checkUsername = (typed: string): string | null =>
  /^[a-z0-9_.]{3,20}$/.test(cleanUsername(typed)) ? null : BAD_USERNAME;

/** What is wrong with it, or null. Counts characters as Postgres does, so an emoji is one. */
export function checkName(typed: string): string | null {
  const { length } = [...typed.trim()];
  return length >= 1 && length <= 40 ? null : BAD_NAME;
}

/** Which box a refusal belongs to, and what to say there. */
export function profileProblem(result: Exclude<SaveProfileResult, 'ok'>): { field: 'name' | 'username' | 'form'; message: string } {
  switch (result) {
    case 'taken':
      return { field: 'username', message: 'Somebody already has this username.' };
    case 'bad-username':
      return { field: 'username', message: BAD_USERNAME };
    case 'bad-name':
      return { field: 'name', message: BAD_NAME };
    case 'offline':
      return { field: 'form', message: 'No connection. Check the internet and try again.' };
    case 'unavailable':
      return { field: 'form', message: 'Could not save. Try again later.' };
  }
}

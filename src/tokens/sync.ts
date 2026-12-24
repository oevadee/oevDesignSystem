import { knownThemeChoice } from './choice';
import type { SavedTheme, ThemeChoice, ThemeStorage } from './types';

/**
 * Calls a function of oevDB in the schema of the app, as whoever is signed in. Resolves to its answer and
 * throws when there is none. With Supabase:
 *
 *     async (name, args) => {
 *       const { data, error } = await client.rpc(name, args);
 *       if (error) throw error;
 *       return data;
 *     }
 */
export type SettingsCall = (name: 'my_settings' | 'save_settings', args: Record<string, unknown>) => Promise<unknown>;

export type ThemeSyncOptions = {
  /** Where the choice is kept on this device. `read` must not fill in defaults, or they count as chosen. */
  local: Pick<ThemeStorage, 'read' | 'write'>;
  /** A second place on this device, for whose theme it has and a change that the account does not have yet. */
  pending: { read: () => string | null; write: (text: string) => void };
  call: SettingsCall;
  /** For the log of the app. A failed exchange is tried again by itself, so nobody has to be told. */
  onError?: (error: unknown) => void;
};

/** The storage for a `ThemeProvider`, with the theme of the account behind it. */
export type ThemeSync = Required<ThemeStorage> & {
  /**
   * Who is signed in, or null. Call it at the start and whenever that changes. Repeating it is harmless, so it can go
   * in Supabase's `onAuthStateChange`.
   */
  setUser: (userId: string | null) => void;
};

/** `user` is null for a change made while signed out, which goes to whoever signs in next. */
type Pending = { change: Partial<ThemeChoice>; at: Times; user: string | null };
/** When each was chosen, as an old colour is not made newer by a later change to dark or light. */
type Times = Partial<Record<keyof ThemeChoice, number>>;

/** So long ago that any real choice is newer. */
const ANCIENT = 1e10;

/**
 * One theme for every app of a person. This device stays in charge of what is on screen: it starts with its own copy and
 * works without a connection. The account decides which choice is the newest, and hands it to the other apps.
 */
export function createThemeSync({ local, pending: slot, call, onError }: ThemeSyncOptions): ThemeSync {
  const listeners = new Set<(change: Partial<ThemeChoice>) => void>();
  let user: string | null = null;
  let { pending, owner } = parseSlot(slot);
  let running: Promise<void> | null = null;

  function setPending(next: Pending | null): void {
    pending = next;
    writeSlot();
  }

  function setOwner(next: string): void {
    if (owner === next) return;
    owner = next;
    writeSlot();
  }

  const writeSlot = () => slot.write(JSON.stringify(pending || owner ? { ...pending, owner } : null));

  /** How long ago and not when, as the clock of this device may be wrong. */
  const save = ({ accentTheme, preference }: Partial<ThemeChoice>, secondsAgo: number) =>
    call('save_settings', {
      p_accent_theme: accentTheme ?? null,
      p_preference: preference ?? null,
      p_seconds_ago: secondsAgo,
    });

  /** Takes over what the account has. A theme that only a newer app knows changes nothing here. */
  function adopt(answer: unknown): void {
    const here = knownThemeChoice(local.read());
    const { accentTheme, preference } = knownThemeChoice(answer as SavedTheme);
    const change: Partial<ThemeChoice> = {
      ...(accentTheme && accentTheme !== here.accentTheme ? { accentTheme } : null),
      ...(preference && preference !== here.preference ? { preference } : null),
    };
    if (Object.keys(change).length === 0) return;
    local.write(change);
    listeners.forEach((listener) => listener(change));
  }

  async function exchange(asking: string, sent: Pending | null): Promise<void> {
    const isOutdated = () => user !== asking || pending !== sent;
    let answer: unknown;
    if (sent) {
      for (const key of ['accentTheme', 'preference'] as const) {
        if (!sent.change[key]) continue;
        answer = await save({ [key]: sent.change[key] }, Math.max(0, Date.now() - (sent.at[key] ?? 0)) / 1000);
        if (isOutdated()) return;
      }
    } else {
      answer = await call('my_settings', {});
      if (isOutdated()) return;
    }
    if (typeof answer !== 'object' || answer === null) throw new Error('Not the settings');
    if (sent) setPending(null);
    adopt(answer);

    const { accentTheme: savedTheme, preference: savedPreference } = answer as NonNullable<SavedTheme>;
    // The look on this device is still of somebody who signed out: this person has not chosen it.
    if (owner !== null && owner !== asking && (savedTheme == null || savedPreference == null)) return;
    setOwner(asking);

    // The first app to sign in passes on what was chosen before there was an account.
    const { accentTheme, preference } = knownThemeChoice(local.read());
    const missing: Partial<ThemeChoice> = {
      ...(accentTheme && savedTheme == null ? { accentTheme } : null),
      ...(preference && savedPreference == null ? { preference } : null),
    };
    if (Object.keys(missing).length === 0) return;
    const seeded = await save(missing, ANCIENT);
    if (user === asking && pending === null) adopt(seeded);
  }

  /** One at a time, and again when something changed on the way. Without an answer the next refresh tries again. */
  function refresh(): Promise<void> {
    if (user === null) return running ?? Promise.resolve();
    running ??= (async () => {
      while (user !== null) {
        const asking: string = user;
        const sent: Pending | null = pending;
        await exchange(asking, sent).catch((error: unknown) => onError?.(error));
        if (user === asking && (pending === sent || pending === null)) break;
      }
      running = null; // In the same step as the last look, so that no change falls in between.
    })();
    return running;
  }

  return {
    read: () => local.read(),
    write: (change) => {
      local.write(change);
      // What waits for somebody else is not a choice of whoever is here now.
      const waiting = pending?.user === user ? pending : null;
      const now = Date.now();
      const at: Times = { ...waiting?.at };
      if (change.accentTheme) at.accentTheme = now;
      if (change.preference) at.preference = now;
      setPending({ change: { ...waiting?.change, ...change }, at, user });
      void refresh();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    refresh,
    setUser: (next) => {
      if (next === user) return;
      user = next;
      // Somebody else's choice is not for this account.
      if (next !== null && pending?.user != null && pending.user !== next) setPending(null);
      void refresh();
    },
  };
}

type SavedSlot = { change?: SavedTheme; at?: number | Times | null; user?: unknown; owner?: unknown };

/** `owner` is whose look this device has: the last account it was exchanged with. */
function parseSlot(slot: ThemeSyncOptions['pending']): { pending: Pending | null; owner: string | null } {
  try {
    const saved = JSON.parse(slot.read() ?? 'null') as SavedSlot | null;
    const owner = typeof saved?.owner === 'string' ? saved.owner : null;
    const change = knownThemeChoice(saved?.change);
    // Up to version 0.5 there was one time for both.
    const at: Times | null =
      typeof saved?.at === 'number' ? { accentTheme: saved.at, preference: saved.at } : typeof saved?.at === 'object' ? saved.at : null;
    if (!at || Object.keys(change).length === 0) return { pending: null, owner };
    return { pending: { change, at, user: typeof saved?.user === 'string' ? saved.user : null }, owner };
  } catch {
    return { pending: null, owner: null }; // Unreadable: nothing waits.
  }
}

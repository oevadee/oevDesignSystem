import { createThemeSync, type SettingsCall } from './sync';
import type { ThemeChoice } from './types';

type Row = { value: string | null; at: number };

/** The functions of oevDB, as its migration defines them: the newest choice wins, each setting on its own. */
function account() {
  const rows: Record<keyof ThemeChoice, Row> = { accentTheme: { value: null, at: -Infinity }, preference: { value: null, at: -Infinity } };
  const cloud = { online: true, calls: [] as string[], onCall: () => {} };
  const call: SettingsCall = async (name, args) => {
    cloud.calls.push(name);
    cloud.onCall();
    await Promise.resolve();
    if (!cloud.online) throw new Error('offline');
    if (name === 'save_settings') {
      const at = Date.now() - Number(args.p_seconds_ago) * 1000;
      for (const [key, value] of [['accentTheme', args.p_accent_theme], ['preference', args.p_preference]] as const) {
        if (value !== null && at >= rows[key].at) rows[key] = { value: value as string, at };
      }
    }
    return { accentTheme: rows.accentTheme.value, preference: rows.preference.value };
  };
  return Object.assign(cloud, { call, rows });
}

/** One app on one device. `restart` starts it again on what it had saved. */
function device(call: SettingsCall, saved: Record<string, unknown> | null = null) {
  const disk = { theme: saved, pending: null as string | null };
  const start = () => {
    const sync = createThemeSync({
      local: { read: () => disk.theme, write: (change) => void (disk.theme = { ...disk.theme, ...change }) },
      pending: { read: () => disk.pending, write: (text) => void (disk.pending = text) },
      call,
    });
    const heard = jest.fn();
    sync.subscribe(heard);
    return { sync, heard, disk, restart: start };
  };
  return start();
}
const settle = async () => {
  for (let i = 0; i < 30; i++) await Promise.resolve();
};

beforeEach(() => jest.useFakeTimers({ now: 1_000_000_000_000, doNotFake: ['queueMicrotask', 'nextTick'] }));
afterEach(() => jest.useRealTimers());

test('a theme picked in one app comes to the other when it is opened', async () => {
  const cloud = account();
  const [fits, pets] = [device(cloud.call), device(cloud.call)];
  fits.sync.setUser('ana');
  pets.sync.setUser('ana');
  await settle();

  fits.sync.write({ accentTheme: 'hotPink' });
  await settle();
  expect(fits.heard).not.toHaveBeenCalled(); // It is on screen there already.
  await pets.sync.refresh();
  expect(pets.heard).toHaveBeenCalledWith({ accentTheme: 'hotPink' });
  expect(pets.disk.theme).toEqual({ accentTheme: 'hotPink' });

  await pets.sync.refresh();
  expect(pets.heard).toHaveBeenCalledTimes(1); // Nothing new.
});

test('a choice made without a connection goes later, also after a restart', async () => {
  const cloud = account();
  let fits = device(cloud.call);
  fits.sync.setUser('ana');
  cloud.online = false;
  fits.sync.write({ accentTheme: 'cobalt' });
  await settle();
  expect(cloud.rows.accentTheme.value).toBeNull();

  fits = fits.restart();
  cloud.online = true;
  fits.sync.setUser('ana');
  await settle();
  expect(cloud.rows.accentTheme.value).toBe('cobalt');
  expect(JSON.parse(fits.disk.pending!)).toEqual({ owner: 'ana' }); // Nothing waits.
});

test('an older choice from offline loses to a newer one, but only for that setting', async () => {
  const cloud = account();
  const [fits, pets] = [device(cloud.call), device(cloud.call)];
  fits.sync.setUser('ana');
  pets.sync.setUser('ana');
  await settle();
  cloud.online = false;
  fits.sync.write({ accentTheme: 'cobalt' });
  await settle();
  fits.sync.write({ preference: 'light' });
  await settle();

  jest.advanceTimersByTime(60_000);
  cloud.online = true;
  pets.sync.write({ accentTheme: 'sunshine' });
  await settle();
  await fits.sync.refresh();
  expect(fits.disk.theme).toEqual({ accentTheme: 'sunshine', preference: 'light' });
  expect(cloud.rows.preference.value).toBe('light');
});

test('the theme from before the account is passed on, but never replaces one', async () => {
  const cloud = account();
  const fits = device(cloud.call, { accentTheme: 'hotPink' });
  fits.sync.setUser('ana');
  await settle();
  expect(cloud.rows.accentTheme.value).toBe('hotPink');
  expect(cloud.rows.preference.value).toBeNull(); // Never chosen, so not passed on.

  const body = device(cloud.call, { accentTheme: 'cobalt', preference: 'dark' });
  body.sync.setUser('ana');
  await settle();
  expect(body.disk.theme).toEqual({ accentTheme: 'hotPink', preference: 'dark' });
  expect(cloud.rows.preference.value).toBe('dark');

  body.sync.write({ accentTheme: 'tangerine' });
  await settle();
  expect(cloud.rows.accentTheme.value).toBe('tangerine');
});

test('picking twice in a row ends on the last one', async () => {
  const cloud = account();
  const fits = device(cloud.call);
  fits.sync.setUser('ana');
  await settle();
  fits.sync.write({ accentTheme: 'cobalt' });
  fits.sync.write({ accentTheme: 'tangerine' });
  await settle();
  expect(cloud.rows.accentTheme.value).toBe('tangerine');
  expect(fits.disk.theme).toEqual({ accentTheme: 'tangerine' });
  expect(fits.heard).not.toHaveBeenCalled(); // Never back to the first one.
});

test('a theme from a newer app changes nothing here, and is not replaced', async () => {
  const cloud = account();
  cloud.rows.accentTheme = { value: 'moonstone', at: 0 };
  const fits = device(cloud.call, { accentTheme: 'hotPink' });
  fits.sync.setUser('ana');
  await settle();
  expect(fits.disk.theme).toEqual({ accentTheme: 'hotPink' });
  expect(cloud.rows.accentTheme.value).toBe('moonstone');
});

test('signed out it stays on this device, and goes along when somebody signs in', async () => {
  const cloud = account();
  cloud.rows.accentTheme = { value: 'cobalt', at: 0 };
  const body = device(cloud.call);
  body.sync.write({ accentTheme: 'sunshine' });
  await settle();
  expect(cloud.calls).toEqual([]);
  body.sync.setUser('ana');
  await settle();
  expect(cloud.rows.accentTheme.value).toBe('sunshine');
});

test('a choice of one person does not go to the account of the next', async () => {
  const [ana, ben] = [account(), account()];
  ben.rows.accentTheme = { value: 'cobalt', at: 0 };
  let current = ana;
  const fits = device((name, args) => current.call(name, args));
  fits.sync.setUser('ana');
  ana.online = false;
  fits.sync.write({ accentTheme: 'hotPink' });
  await settle();
  fits.sync.setUser(null);
  current = ben;
  fits.sync.setUser('ben');
  await settle();
  expect(ben.rows.accentTheme.value).toBe('cobalt');
  expect(fits.disk.theme).toEqual({ accentTheme: 'cobalt' });
});

test('changing dark or light does not make an older colour newer', async () => {
  const cloud = account();
  const [fits, pets] = [device(cloud.call), device(cloud.call)];
  fits.sync.setUser('ana');
  pets.sync.setUser('ana');
  await settle();
  cloud.online = false;
  fits.sync.write({ accentTheme: 'cobalt' });
  await settle();
  jest.advanceTimersByTime(60_000);
  cloud.online = true;
  pets.sync.write({ accentTheme: 'sunshine' });
  await settle();
  jest.advanceTimersByTime(60_000);
  fits.sync.write({ preference: 'light' });
  await settle();
  expect([cloud.rows.accentTheme.value, cloud.rows.preference.value]).toEqual(['sunshine', 'light']);
  expect(fits.disk.theme).toEqual({ accentTheme: 'sunshine', preference: 'light' });
});

test('a choice that waited since an older version still goes', async () => {
  const cloud = account();
  const fits = device(cloud.call);
  fits.disk.pending = JSON.stringify({ change: { accentTheme: 'cobalt' }, at: Date.now(), user: 'ana' });
  fits.restart().sync.setUser('ana');
  await settle();
  expect(cloud.rows.accentTheme.value).toBe('cobalt');
});

test('says why it failed', async () => {
  const onError = jest.fn();
  const failure = new Error('no such function');
  const sync = createThemeSync({
    local: { read: () => null, write: () => {} },
    pending: { read: () => null, write: () => {} },
    call: async () => { throw failure; },
    onError,
  });
  sync.setUser('ana');
  await settle();
  expect(onError).toHaveBeenCalledWith(failure);
});

test('the look that one person leaves behind is not saved for the next', async () => {
  const [ana, ben] = [account(), account()];
  let current = ana;
  let fits = device((name, args) => current.call(name, args), { accentTheme: 'hotPink', preference: 'light' });
  fits.sync.setUser('ana');
  await settle();
  expect(ana.rows.accentTheme.value).toBe('hotPink');
  fits.sync.setUser(null);
  fits = fits.restart();
  current = ben;
  fits.sync.setUser('ben');
  await settle();
  expect([ben.rows.accentTheme.value, ben.rows.preference.value]).toEqual([null, null]);

  fits.sync.write({ accentTheme: 'cobalt' });
  await settle();
  expect([ben.rows.accentTheme.value, ben.rows.preference.value]).toEqual(['cobalt', null]);
});

test('a choice made signed out does not take along what still waited for somebody else', async () => {
  const [ana, ben] = [account(), account()];
  let current = ana;
  const fits = device((name, args) => current.call(name, args));
  fits.sync.setUser('ana');
  await settle();
  ana.online = false;
  fits.sync.write({ accentTheme: 'hotPink' });
  await settle();
  fits.sync.setUser(null);
  fits.sync.write({ preference: 'light' });
  current = ben;
  fits.sync.setUser('ben');
  await settle();
  expect([ben.rows.accentTheme.value, ben.rows.preference.value]).toEqual([null, 'light']);
});

test('an answer that comes after signing out is dropped', async () => {
  const cloud = account();
  cloud.rows.accentTheme = { value: 'cobalt', at: 0 };
  const fits = device(cloud.call);
  fits.sync.setUser('ana');
  fits.sync.setUser(null);
  await settle();
  expect(fits.heard).not.toHaveBeenCalled();
});

test('the same user again asks nothing, and a damaged note of what waits is ignored', async () => {
  const cloud = account();
  const fits = device(cloud.call);
  fits.disk.pending = '{"change":{"accentTheme":"toString"},"at":1}';
  const again = fits.restart();
  again.sync.setUser('ana');
  again.sync.setUser('ana');
  await settle();
  expect(cloud.calls).toEqual(['my_settings']);
});

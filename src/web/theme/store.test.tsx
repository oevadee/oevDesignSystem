import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';

import { paletteFor, type SettingsCall } from '../../tokens';
import { changeDevice, mockDevice } from '../testing';

import { createThemeStore } from './store';
import { ThemeProvider, useTheme } from './ThemeProvider';

const KEY = 'app.theme';
const variable = (name: string) => document.documentElement.style.getPropertyValue(name);

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('style');
  mockDevice('light');
});

test('starts on dark Ultraviolet, even when the device is light', () => {
  const store = createThemeStore({ storageKey: KEY });
  store.apply();
  expect(store.get()).toMatchObject({ preference: 'dark', accentTheme: 'ultraviolet', scheme: 'dark' });
  expect(variable('--oev-background')).toBe(paletteFor('ultraviolet', 'dark').background);
  expect(document.documentElement.dataset.scheme).toBe('dark');
});

test('remembers the choice, and the background for the first paint', () => {
  createThemeStore({ storageKey: KEY }).set({ accentTheme: 'hotPink', preference: 'light' });
  expect(localStorage.getItem(`${KEY}-background`)).toBe(paletteFor('hotPink', 'light').background);
  expect(createThemeStore({ storageKey: KEY }).get().colors).toBe(paletteFor('hotPink', 'light'));
});

test.each(['not json', '{"preference":"sepia","accentTheme":"toString"}'])('falls back when the saved text is %s', (saved) => {
  localStorage.setItem(KEY, saved);
  expect(createThemeStore({ storageKey: KEY }).get()).toMatchObject({ preference: 'dark', accentTheme: 'ultraviolet' });
});

test('sets the variables an app adds', () => {
  const store = createThemeStore({ storageKey: KEY, variables: (theme, scheme) => ({ '--tile': `${theme}-${scheme}` }) });
  store.set({ accentTheme: 'cobalt' });
  expect(variable('--tile')).toBe('cobalt-dark');
});

test('follows the device only when asked to', () => {
  const store = createThemeStore({ storageKey: KEY });
  changeDevice('dark');
  store.set({ preference: 'system' });
  expect(store.get().scheme).toBe('dark');
  changeDevice('light');
  expect(store.get().scheme).toBe('light');
  store.set({ preference: 'dark' });
  expect(store.get().scheme).toBe('dark');
});

test('a component follows a change, also one from another tab', () => {
  const store = createThemeStore({ storageKey: KEY });
  const wrapper = ({ children }: { children: ReactNode }) => <ThemeProvider store={store}>{children}</ThemeProvider>;
  const { result } = renderHook(() => useTheme(), { wrapper });
  act(() => result.current.setAccentTheme('sunshine'));
  expect(result.current.colors).toBe(paletteFor('sunshine', 'dark'));

  localStorage.setItem(KEY, JSON.stringify({ preference: 'light', accentTheme: 'cobalt' }));
  act(() => void window.dispatchEvent(new StorageEvent('storage', { key: KEY })));
  expect(result.current.colors).toBe(paletteFor('cobalt', 'light'));
});

test('saves only what was chosen, so that a default never counts as a choice', () => {
  createThemeStore({ storageKey: KEY }).set({ accentTheme: 'cobalt' });
  expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ accentTheme: 'cobalt' });
});

test('with an account, the theme of another app is painted, and a choice here is sent', async () => {
  let account = { accentTheme: 'hotPink', preference: 'light' };
  const call = jest.fn<Promise<unknown>, Parameters<SettingsCall>>(async (_, args) => {
    if (args.p_accent_theme) account = { ...account, accentTheme: String(args.p_accent_theme) };
    return account;
  });
  const store = createThemeStore({ storageKey: KEY, call });
  store.apply();
  expect(call).not.toHaveBeenCalled(); // Nobody is signed in yet.

  store.setUser('ana');
  await waitFor(() => expect(variable('--oev-background')).toBe(paletteFor('hotPink', 'light').background));
  expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual(account); // The next start has it at once.

  store.set({ accentTheme: 'cobalt' });
  await waitFor(() => expect(account.accentTheme).toBe('cobalt'));
  await waitFor(() => expect(JSON.parse(localStorage.getItem(`${KEY}-pending`)!)).toEqual({ owner: 'ana' }));

  account = { accentTheme: 'sunshine', preference: 'dark' };
  document.dispatchEvent(new Event('visibilitychange')); // Back from another tab or app.
  await waitFor(() => expect(store.get()).toMatchObject(account));

  account = { accentTheme: 'tangerine', preference: 'light' };
  window.dispatchEvent(new Event('online'));
  await waitFor(() => expect(store.get()).toMatchObject(account));
});

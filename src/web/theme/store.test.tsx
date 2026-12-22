import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';

import { paletteFor } from '../../tokens';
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

import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Appearance } from 'react-native';

import { paletteFor } from '../../tokens';

import { ThemeProvider, useTheme, type ThemeStorage } from './ThemeProvider';

let saved: Record<string, unknown> = {};
const storage: ThemeStorage = {
  read: () => saved,
  write: (change) => void Object.assign(saved, change),
};

jest.mock('expo-system-ui', () => ({ setBackgroundColorAsync: jest.fn(async () => {}) }));

const setColorScheme = jest.spyOn(Appearance, 'setColorScheme').mockImplementation(() => {});
const Wrapper = ({ children }: { children: ReactNode }) => (
  <ThemeProvider storage={storage}>{children}</ThemeProvider>
);
const mount = () => renderHook(() => useTheme(), { wrapper: Wrapper });

beforeEach(() => {
  saved = {};
  setColorScheme.mockClear();
});

test('starts dark, even when the iPhone is light', async () => {
  const { result } = await mount();
  expect(result.current.preference).toBe('dark');
  expect(result.current.colors).toBe(paletteFor('ultraviolet', 'dark'));
  expect(setColorScheme).toHaveBeenLastCalledWith('dark');
});

test('remembers the choice after a restart', async () => {
  const first = await mount();
  await act(async () => first.result.current.setPreference('light'));
  expect(first.result.current.colors).toBe(paletteFor('ultraviolet', 'light'));
  await first.unmount();

  const second = await mount();
  expect(second.result.current.preference).toBe('light');
  expect(second.result.current.scheme).toBe('light');
});

test('matching the iPhone removes the override', async () => {
  const { result } = await mount();
  await act(async () => result.current.setPreference('system'));
  expect(setColorScheme).toHaveBeenLastCalledWith('auto');
  expect(result.current.scheme).toBe('light'); // what React Native's Jest setup reports
});

test('falls back to dark when the stored value is unknown', async () => {
  saved.preference = 'sepia';
  const { result } = await mount();
  expect(result.current.preference).toBe('dark');
});

test('starts on Ultraviolet, the logo colour', async () => {
  const { result } = await mount();
  expect(result.current.accentTheme).toBe('ultraviolet');
});

test('remembers the colour theme after a restart, in both schemes', async () => {
  const first = await mount();
  await act(async () => first.result.current.setAccentTheme('hotPink'));
  expect(first.result.current.colors).toBe(paletteFor('hotPink', 'dark'));
  await act(async () => first.result.current.setPreference('light'));
  expect(first.result.current.colors).toBe(paletteFor('hotPink', 'light'));
  await first.unmount();

  const second = await mount();
  expect(second.result.current.accentTheme).toBe('hotPink');
  expect(second.result.current.colors).toBe(paletteFor('hotPink', 'light'));
});

test('falls back to Ultraviolet when the stored theme is unknown', async () => {
  saved.accentTheme = 'toString';
  const { result } = await mount();
  expect(result.current.accentTheme).toBe('ultraviolet');
});

test('works without storage', async () => {
  const { result } = await renderHook(() => useTheme(), { wrapper: ThemeProvider });
  await act(async () => result.current.setAccentTheme('cobalt'));
  expect(result.current.colors).toBe(paletteFor('cobalt', 'dark'));
});

import { act, render } from '@testing-library/react-native';
import * as icons from 'expo-alternate-app-icons';
import { Appearance, AppState } from 'react-native';

import { accentThemeIds, type ThemeChoice, type ThemeStorage } from '../../tokens';
import { ThemeProvider } from '../theme';

import { AppIcon, appIconFor } from '.';

jest.mock('expo-system-ui', () => ({ setBackgroundColorAsync: async () => {} }));
jest.spyOn(Appearance, 'setColorScheme').mockImplementation(() => {});

test('every theme but the default has a name of its own', () => {
  expect(accentThemeIds.map(appIconFor)).toEqual([null, 'HotPink', 'ElectricLime', 'CyberAqua', 'Tangerine', 'Cobalt', 'Sunshine']);
});

test('the icon follows a theme that came from another app, once the app is in front', async () => {
  let tell: (change: Partial<ThemeChoice>) => void = () => {};
  const storage: ThemeStorage = {
    read: () => null,
    write: () => {},
    subscribe: (listener) => {
      tell = listener;
      return () => {};
    },
  };
  const inFront: ((state: 'active') => void)[] = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
    inFront.push(listener as (state: 'active') => void);
    return { remove: () => void inFront.splice(inFront.indexOf(listener as (state: 'active') => void), 1) } as ReturnType<typeof AppState.addEventListener>;
  });
  AppState.currentState = 'active';
  await render(<ThemeProvider storage={storage}><AppIcon /></ThemeProvider>);
  expect(icons.setAlternateAppIcon).not.toHaveBeenCalled(); // The default already has the right one.

  await act(async () => tell({ accentTheme: 'hotPink' }));
  expect(icons.getAppIconName()).toBe('HotPink');

  AppState.currentState = 'background';
  await act(async () => tell({ accentTheme: 'cobalt' }));
  expect(icons.getAppIconName()).toBe('HotPink');
  await act(async () => inFront.forEach((listener) => listener('active')));
  expect(icons.getAppIconName()).toBe('Cobalt');

  await act(async () => tell({ accentTheme: 'ultraviolet' }));
  expect(icons.getAppIconName()).toBe('Cobalt'); // Not in front.
  AppState.currentState = 'active';
  await act(async () => inFront.forEach((listener) => listener('active')));
  expect(icons.getAppIconName()).toBeNull();
});

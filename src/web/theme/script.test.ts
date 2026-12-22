import { accentThemeIds, type AccentTheme, type ColorScheme } from '../../tokens';
import { mockDevice } from '../testing';

import { themeScript } from './script';
import { createThemeStore } from './store';

const KEY = 'app.theme';
const options = {
  storageKey: KEY,
  variables: (theme: AccentTheme, scheme: ColorScheme) => ({ '--tile': `${theme}-${scheme}` }),
};
const root = document.documentElement;

beforeEach(() => {
  localStorage.clear();
  document.head.innerHTML = '<meta name="theme-color" content="">';
});

function painted(paint: () => void) {
  root.removeAttribute('style');
  delete root.dataset.scheme;
  paint();
  return { style: root.style.cssText, scheme: root.dataset.scheme, bar: document.querySelector('meta')!.content };
}

const run = (code: string) => new Function(code)();

const choices = accentThemeIds.flatMap((accentTheme) =>
  ['dark', 'light', 'system'].map((preference) => JSON.stringify({ accentTheme, preference })),
);
const broken = ['null', 'not json', '"text"', '{"preference":"sepia","accentTheme":"toString"}', '{"accentTheme":["cobalt"]}'];

describe.each(['light', 'dark'] as const)('on a %s device', (device) => {
  test.each([...choices, ...broken])('paints the same as the store for %s', (saved) => {
    mockDevice(device);
    localStorage.setItem(KEY, saved);
    const script = painted(() => run(themeScript(options)));
    expect(script.style).toContain('--oev-background');
    expect(script).toEqual(painted(() => createThemeStore(options).apply()));
  });
});

test('nothing in it can close the script tag', () => {
  expect(themeScript({ storageKey: '</script>' })).not.toContain('<');
});

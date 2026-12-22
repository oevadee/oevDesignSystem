/** @jest-environment node */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { renderToString } from 'react-dom/server';

import { AccentThemePicker, createThemeStore, paletteFor, ThemeProvider, themeScript, useTheme } from '.';

test('there is no browser here', () => {
  expect(typeof window).toBe('undefined');
});

test('a server renders the default theme', () => {
  const store = createThemeStore({ storageKey: 'app.theme' });
  store.apply();
  const Background = () => useTheme().colors.background;
  const html = renderToString(
    <ThemeProvider store={store}>
      <Background />
      <AccentThemePicker />
    </ThemeProvider>,
  );
  expect(html).toContain(paletteFor('ultraviolet', 'dark').background);
  expect(html).toContain('Ultraviolet');
});

test('a server can make the theme script', () => {
  expect(themeScript({ storageKey: 'app.theme' })).toContain('app.theme');
});

/** React refuses these in a Server Component. The other files stay without the line, so both sides can use them. */
test('files that use hooks or context are marked for the client, and no others', () => {
  for (const folder of ['components', 'theme']) {
    for (const file of readdirSync(join(__dirname, folder)).filter((name) => /(?<!\.test)\.tsx?$/.test(name))) {
      const text = readFileSync(join(__dirname, folder, file), 'utf8');
      const needsClient = /\b(use[A-Z]\w*|createContext)(<[^>]*>)?\(/.test(text);
      expect([file, text.startsWith("'use client';")]).toEqual([file, needsClient]);
    }
  }
});

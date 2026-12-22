import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { accentThemeIds, minTouch, paletteFor, radius, spacing } from '../tokens';

import { colorVariables } from './theme';

const css = readFileSync(join(__dirname, 'web.css'), 'utf8');
const root = Object.fromEntries(
  [...css.slice(css.indexOf(':root {'), css.indexOf('}')).matchAll(/(--[\w-]+): ([^;]+);/g)].map(([, name, value]) => [name, value]),
);
const scale = (name: string, values: Record<string, number>) =>
  Object.fromEntries(Object.entries(values).map(([step, value]) => [`--oev-${name}-${step}`, `${value}px`]));

test('the variables in the stylesheet are the tokens', () => {
  expect(root).toEqual({
    ...colorVariables('ultraviolet', 'dark'),
    ...scale('spacing', spacing),
    ...scale('radius', radius),
    '--oev-min-touch': `${minTouch}px`,
  });
});

test('every variable and class it uses is prefixed and exists', () => {
  for (const [, name] of css.matchAll(/var\((--[\w-]+)/g)) expect(root).toHaveProperty([name!]);
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^{}]*\}/g, '');
  for (const [name] of rules.matchAll(/\.[a-z][\w-]*/g)) expect(name).toMatch(/^\.oev-/);
});

test('every class a component uses has a style', () => {
  const folder = join(__dirname, 'components');
  const code = readdirSync(folder).filter((name) => !name.includes('.test.')).map((name) => readFileSync(join(folder, name), 'utf8')).join('\n');
  const used = new Set([...code.matchAll(/['"\s](oev-[a-z-]*[a-z])(?=['"\s])/g)].map(([, name]) => name!));
  expect(used.size).toBeGreaterThan(20);
  for (const name of used) expect(css).toContain(`.${name}`);
});

test('a delete button reads in every theme', () => {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((at) => {
      const value = parseInt(hex.slice(at, at + 2), 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  for (const id of accentThemeIds) {
    for (const scheme of ['dark', 'light'] as const) {
      const { background, danger } = paletteFor(id, scheme);
      const [low, high] = [luminance(background), luminance(danger)].sort((a, b) => a - b);
      expect((high! + 0.05) / (low! + 0.05)).toBeGreaterThanOrEqual(4.5);
    }
  }
});

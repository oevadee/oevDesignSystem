import { accentThemeIds, DEFAULT_ACCENT_THEME, type AccentTheme, type ColorScheme } from '../../tokens';

import type { ThemeStoreOptions } from './store';
import { colorVariables } from './variables';

type Looks = Record<string, Record<ColorScheme, Record<string, string>>>;

/**
 * JavaScript for a `<script>` at the start of `<body>`, for pages rendered on a server. The server cannot
 * know the saved theme, so this paints it before anything shows. Pass the same options as to
 * `createThemeStore`. Can be called in a Server Component, unlike the store.
 */
export function themeScript({ storageKey, variables }: Pick<ThemeStoreOptions, 'storageKey' | 'variables'>): string {
  const look = (theme: AccentTheme, scheme: ColorScheme) => ({
    ...colorVariables(theme, scheme),
    ...variables?.(theme, scheme),
  });
  const looks: Looks = Object.fromEntries(
    accentThemeIds.map((theme) => [theme, { dark: look(theme, 'dark'), light: look(theme, 'light') }]),
  );
  // `<` could close the script tag early.
  const values = [storageKey, DEFAULT_ACCENT_THEME, looks].map((value) => JSON.stringify(value).replace(/</g, '\\u003c'));
  return `(${PAINT})(${values.join(',')})`;
}

/**
 * The same as `parseThemeChoice` and the store's `apply`; `script.test.ts` compares them. Written as text,
 * because a compiled function may call helpers that the page does not have.
 */
const PAINT = `function(key,fallback,looks){
var saved=null;try{saved=JSON.parse(localStorage.getItem(key))}catch(e){}
saved=saved||{};
var theme=typeof saved.accentTheme==='string'&&Object.prototype.hasOwnProperty.call(looks,saved.accentTheme)?saved.accentTheme:fallback;
var light=saved.preference==='light'||saved.preference==='system'&&matchMedia('(prefers-color-scheme: light)').matches;
var scheme=light?'light':'dark',look=looks[theme][scheme],root=document.documentElement;
root.dataset.scheme=scheme;root.style.colorScheme=scheme;
for(var name in look)root.style.setProperty(name,look[name]);
var bar=document.querySelector('meta[name="theme-color"]');if(bar)bar.setAttribute('content',look['--oev-background'])
}`;

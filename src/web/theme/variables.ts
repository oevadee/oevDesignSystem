import { paletteFor, type AccentTheme, type ColorScheme } from '../../tokens';

/** A theme's colours as the CSS variables that `web.css` uses, such as `--oev-accent-text`. */
export function colorVariables(theme: AccentTheme, scheme: ColorScheme): Record<`--oev-${string}`, string> {
  return Object.fromEntries(
    Object.entries(paletteFor(theme, scheme)).map(([role, color]) => [
      `--oev-${role.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`,
      color,
    ]),
  );
}

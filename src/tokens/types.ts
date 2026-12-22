export type ThemePreference = 'dark' | 'light' | 'system';

export type Colors = {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  line: string;
  /** Fills: primary buttons, selected chips and segments, switches. */
  accent: string;
  /** Text and icons on an `accent` fill. */
  onAccent: string;
  /** The accent hue as text, icons, tints and outlines on `background` or `surface`. */
  accentText: string;
  /** The accent at low strength: tinted chips, icon squares, the current tab. #RRGGBBAA. */
  accentSoft: string;
  /** The surface, a little see-through: chips and buttons laid over a picture. #RRGGBBAA. */
  glass: string;
  danger: string;
};

export type AccentTheme =
  | 'ultraviolet'
  | 'hotPink'
  | 'electricLime'
  | 'cyberAqua'
  | 'tangerine'
  | 'cobalt'
  | 'sunshine';

/** What the person picked. An app saves it and hands it back at the next start. */
export type ThemeChoice = { preference: ThemePreference; accentTheme: AccentTheme };

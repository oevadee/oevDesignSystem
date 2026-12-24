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
  /** The accent hue as text, icons, outlines and progress bars, on `background` or `surface`. */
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

/** A choice as it was saved. It may be old, from a newer version, or damaged. */
export type SavedTheme = { preference?: unknown; accentTheme?: unknown } | null;

/**
 * Where an app keeps the choice. The library stores nothing itself, so each app keeps its own keys.
 * Pass one object made outside the component, not a new one on each render.
 */
export type ThemeStorage = {
  /** Synchronous, so the first frame has the right colours. Missing or unknown values get the default. */
  read: () => SavedTheme;
  /** Gets only what changed. */
  write: (change: Partial<ThemeChoice>) => void;
  /** Tells about a change that came from elsewhere. `createThemeSync` adds this one and the next. */
  subscribe?: (listener: (change: Partial<ThemeChoice>) => void) => () => void;
  /** Looks for such a change. Called when somebody comes back to the app. */
  refresh?: () => Promise<void>;
};

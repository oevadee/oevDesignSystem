/** Plain values, safe to import anywhere: iPhone, web or a script. Nothing here may import React Native code. */
export { knownThemeChoice, parseThemeChoice } from './choice';
export {
  accentThemeIds,
  accentThemes,
  DEFAULT_ACCENT_THEME,
  paletteFor,
  palettes,
  type ColorScheme,
} from './colors';
export {
  avatarLook,
  checkName,
  checkUsername,
  cleanUsername,
  personLines,
  profileProblem,
  type Person,
  type SaveProfileResult,
} from './person';
export { minTouch, radius, spacing, type, type TextVariant } from './scales';
export {
  checkEmail,
  checkPassword,
  MIN_PASSWORD,
  ONE_ACCOUNT,
  signInNotices,
  signInProblem,
  type ForgotResult,
  type SignInProblem,
  type SignInResult,
  type SignUpResult,
} from './signIn';
export { createThemeSync, type SettingsCall, type ThemeSync, type ThemeSyncOptions } from './sync';
export type { AccentTheme, Colors, SavedTheme, ThemeChoice, ThemePreference, ThemeStorage } from './types';

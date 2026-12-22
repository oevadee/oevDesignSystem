# Using oevDesignSystem

Read this before you build or change a screen in an app that uses `oev-design-system`. "Make it look like oevFits" means: follow this file.

## Rules

1. Look for a component here before you write one. Never style a bare `Pressable`, `Text` or `TextInput` to look like one of these.
2. Colors come from `useTheme().colors`, by role. Never write a hex value in a screen.
3. Spacing, corners and text sizes come from `spacing`, `radius` and `type`. Never invent an in-between value.
4. Every screen must work in all seven themes, in dark and in light. Dark Ultraviolet is the default.
5. Each touch target is at least `minTouch` (44) points. Every icon-only control has a label for VoiceOver.
6. A screen has one `primary` button at most.
7. When two apps need the same new component, add it to oevDesignSystem, not to both apps. When only one app needs it, build it there from these parts.

## Colors

| Role | Use it for |
|---|---|
| `background` | The screen |
| `surface` | Cards, sheets, inputs, chips that are not selected |
| `text`, `textMuted` | Main text; captions and secondary text |
| `line` | Dividers and borders |
| `accent` | **Fills only**: primary button, selected chip or segment |
| `onAccent` | Text and icons on top of `accent` |
| `accentText` | The accent as text, icons or outlines. Some accents are too pale to read in light mode, so never use `accent` for these |
| `accentSoft` | A tint behind an icon or a second action |
| `glass` | A chip or button laid over a picture |
| `danger` | Errors and destructive actions |

`Text` and `Button` already pick `accentText` when you ask them for `accent`.

Over a live camera or a photo, use the neutral `palettes[scheme]`, so that a tint does not fight the picture.

## Scales

- `spacing`: `xs` 4, `sm` 8, `md` 16, `lg` 24, `xl` 32, `xxl` 48. Screens have `md` around the content.
- `radius`: `sm` 8, `md` 12 for buttons and inputs, `lg` 20 for cards, `xl` 28 for big picture cards, `full` for pills.
- `type`: `title` 28, `heading` 20, `body` 17, `caption` 13. System font.

## Components

Import these from `oev-design-system/native`. On the web, see below.

| Component | When |
|---|---|
| `Screen` | The root of every screen. `scroll` for long content; add the `top` edge when there is no header |
| `Text` | All text. `variant` sets the size, `color` the role |
| `Button` | Actions with a label. `primary` for the main one, `soft` for a second that should stand out, `secondary` for others, `quiet` for text links, `danger` to delete. `large` is the tall pill for a screen's single main action |
| `IconButton` | Round button with an SF Symbol, alone or in a row with `showLabel` |
| `Chip` | Filters and tags, with an optional `count` |
| `Segmented` | Choose one of two to four short options |
| `TextField` | Names, handles and other short text without autocorrect |
| `ThemedInput` | Any other text box. You set its padding and height |
| `SettingsCard` | A titled group with an icon, on settings and profile screens |
| `EmptyState` | A list or screen with nothing in it, with the action that fills it |
| `StepHeader` | Header of a full-screen modal whose steps show and hide it |
| `Confetti` | A happy moment. Change `burst` to play it. Silent with Reduce Motion |
| `confirmDiscard` | Ask before unsaved work is lost |
| `AccentThemePicker` | The row of seven theme dots, for settings or profile |

Icons are SF Symbols by name, such as `checkmark`.

## Web

`oev-design-system/web` has the same themes and components for React DOM. Import `oev-design-system/web.css` once. Never import `oev-design-system/native` on the web.

The rules above hold here too. Colors and scales are CSS variables: `--oev-accent-text`, `--oev-spacing-md`, `--oev-radius-lg`. Text is 15px, 13px for captions and 17px for headings.

| Component | Different from the iPhone |
|---|---|
| `Button` | Also `small`, and `type="submit"` for forms. For a link, use `<a className={buttonClass({ variant })}>` |
| `IconButton` | 40px on a computer, never under 44px on a touch screen |
| `Chip`, `Segmented`, `EmptyState`, `AccentThemePicker` | The same |
| `TextField` | Shows its own `label`, `note` and `error` |
| `Switch` | A whole row: label, note and switch |
| `Card` | In place of `SettingsCard`. Title, icon and `action` are optional |
| `Avatar` | A picture, or a first letter on a color. Pass an id that never changes as `seed` |
| `ConfirmDialog` | In place of `confirmDiscard`. Name the action on the button, and set `destructive` when it cannot be undone |
| `Loading` | One line with a spinner. When loading fails, show an `EmptyState` with a retry action |

Icons are your own SVGs that draw in `currentColor`, passed as elements: `icon={<Check />}`.

`useTheme()` returns the same as on the iPhone. Use it for settings and drawings; everything else reads the CSS variables.

In Next.js, a Server Component can use `Avatar`, `Card`, `Loading`, `buttonClass` and a `Chip` without `onPress`. Anything that takes a function, such as `onPress` or `onChange`, goes in a file with `'use client'`. On the server and in the first render `useTheme()` gives dark Ultraviolet, then the saved theme. The CSS variables have the saved theme from the start.

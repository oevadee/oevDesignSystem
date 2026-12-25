# Using oevDesignSystem

Read this before you build or change a screen in an app that uses `oev-design-system`. "Make it look like oevFits" means: follow this file.

## The feel

A calm, dark app with one loud color. Every oev app should look like the same person made it.

- **Color comes from the theme.** The background, the cards and even the gray text carry a little of the theme's hue. On top of that there is one accent, used sparingly: the main button, what is selected, today's progress. A screen with accent everywhere has none.
- **Flat and round.** Depth comes from `surface` on `background`, not from shadows or gradients. Corners are generous, and every button is a full pill.
- **Glass floats, cards do not.** On the iPhone the header, the tab bar and a button over a picture or a list are Liquid Glass. The content below them is never glass.
- **The content is the hero.** A photo, a number or today's plan is the largest thing on the screen. Controls stay quiet around it.
- **Two or three text sizes per screen.** One bold title, headings on cards, small muted captions for the rest. Weight and `textMuted` make the order clear, not more sizes.
- **Little motion.** Presses fade, and the main button gives a light tap. `Confetti` is for rare, earned moments. Reduce Motion always wins.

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
| `accent` | **Fills only**: primary button, selected chip or segment. Not for progress, see `accentText` |
| `onAccent` | Text and icons on top of `accent` |
| `accentText` | The accent as text, icons, outlines, and the filled part of a progress bar or ring, on a track in `line`. Some accents are too pale to see in light mode, so never use `accent` for these |
| `accentSoft` | A tint behind an icon or a second action |
| `glass` | A chip or button laid over a picture, on the web. On the iPhone use `Glass` |
| `danger` | Errors and destructive actions |

`Text` and `Button` already pick `accentText` when you ask them for `accent`.

Over a live camera or a photo, use the neutral `palettes[scheme]`, so that a tint does not fight the picture.

## Scales

- `spacing`: `xs` 4, `sm` 8, `md` 16, `lg` 24, `xl` 32, `xxl` 48. Screens have `md` around the content.
- `radius`: `sm` 8, `md` 12 for inputs, `lg` 20 for cards, `xl` 28 for big picture cards, `full` for buttons and pills. On the iPhone a corner that is not `full` also gets `borderCurve: 'continuous'`, the smooth corner of iOS.
- `type`: `title` 28, `heading` 20, `body` 17, `caption` 13. System font.

## Components

Import these from `oev-design-system/native`. On the web, see below.

| Component | When |
|---|---|
| `Screen` | The root of every screen. `scroll` for long content; for a list that fills the screen, see [Layouts](#on-the-iphone) |
| `Text` | All text. `variant` sets the size, `color` the role |
| `Button` | Actions with a label. `primary` for the main one, `soft` for a second that should stand out, `secondary` for others, `quiet` for text links, `danger` to delete. `large` is the taller one for a screen's single main action. `floating` makes it glass, over a picture or a list |
| `IconButton` | Round button with an SF Symbol, alone or in a row with `showLabel`. `floating` makes it glass |
| `Glass` | The surface of anything else that floats over a picture or a list, such as a label on a photo. Never for a card, and never glass on glass. Over a camera, which is always dark, give it `scheme="dark"` |
| `Chip` | Filters and tags, with an optional `count` |
| `Segmented` | Choose one of two to four short options |
| `TextField` | Names, handles and other short text without autocorrect. Give it a `label`, never only a placeholder. It shows its own `note` and `error` |
| `Switch` | On or off, as a row in a card: label, note and switch |
| `ThemedInput` | Any other text box. You set its padding and height |
| `Card` | Everything that belongs together. Title, icon and `action` are optional. `onPress` makes all of it open something |
| `SettingsCard` | A `Card` that always has a title and an icon, on settings and profile screens |
| `Rows`, `Row` | The list in a card. Buttons beside a row that opens something go in `actions`. `Rows` draws the hairlines; `RowPlace` does that for a `FlatList` |
| `SearchField` | The round box that searches the list below it |
| `FooterScreen` | A long form whose one or two buttons stay in reach |
| `HeaderButton` | The `action` of a `TabStack` |
| `Loading` | One line with a spinner. When loading fails, show an `EmptyState` with a retry action |
| `Settings` | The whole settings screen. See [Settings](#settings) |
| `Profile` | The whole profile screen. See [Profile](#profile) |
| `ProfileForm` | Name and username, in Settings and for somebody new |
| `ProfileButton` | The way to the profile. `TabStack` places it |
| `Avatar` | A picture, a first letter on a color, or a person when there is no name. Pass an id that never changes as `seed` |
| `SignIn` | The whole sign-in screen. See [Signing in](#signing-in) |
| `ErrorText` | What went wrong in a form, read out as it appears |
| `confirmDeleteAccount` | Ask before an account goes, and with more than one app also how much of it |
| `EmptyState` | A list or screen with nothing in it, with the action that fills it. Give that a `soft` variant when the screen has another main button |
| `StepHeader` | Header of a full-screen modal whose steps show and hide it |
| `Confetti` | A happy moment. Change `burst` to play it. Silent with Reduce Motion |
| `confirmDiscard` | Ask before unsaved work is lost. A modal uses `useConfirmDiscard` |
| `AccentThemePicker` | The row of seven theme dots, for settings or profile |

From `oev-design-system/navigation`:

| Part | When |
|---|---|
| `AppTabs` | The tab bar. Give it the tabs, it does the look |
| `TabStack` | The `_layout` of every tab: a glass header with the title, and the profile at the top right |
| `useModalOptions` | The `options` of every modal, with Cancel or Close at the top left |
| `useConfirmDiscard` | Asks before a form with changes is closed, by its button or by swiping. Call it where both saving and deleting can reach `leave` |
| `useHeaderOptions` | The `screenOptions` of every `Stack` |
| `useNavigationTheme` | The theme of `expo-router`, around the root `Stack` |

Icons are SF Symbols by name, such as `checkmark`.

## Layouts

### On the iPhone

- **Tabs**: three to five native tabs, each one word with a filled SF Symbol when selected. The first is Today: what matters now, and the quickest way to act on it. `AppTabs` draws them.
- **A tab's screen**: `TabStack` puts the title in the glass header, with the profile on the right and at most one more button next to it. Below it `Screen scroll` with `gap: spacing.md`: first what needs an answer, then the main content, then the history. Never write the title in the content again.
- **Profile and settings** are not tabs. The button at the top right of every tab opens the profile, and Settings is one step further. Neither is a modal, and there is no gear in the header.
- **Cards** hold everything that belongs together: `surface`, `radius.lg`, `spacing.md` inside, no border. `Card` does this.
- **Tiles**, two in a row with `spacing.md` between them, suit a few equal things. Each has an icon on an `accentSoft` square, a name, one big value and a muted caption.
- **Rows** in a card have the name in `body` and the details below in a muted `caption`, joined with ` · `. A hairline in `line` separates them. The whole row opens the item. Always `Row` in `Rows`.
- **A detail screen** starts with the picture, the title and one muted line, all centered, then one card per subject. Deleting comes last.
- **Adding and editing** open as a modal, one column, with the save button at the end, or in the footer of a `FooterScreen` when the form is long. Cancel is at the top left, from `useModalOptions`, and `useConfirmDiscard` asks before changes are lost.
- **Several steps**, such as onboarding, use a full-screen modal with `StepHeader`: one question per step, the main button at the bottom and a `quiet` Skip below it.
- **The header** is glass, and the content scrolls under it. Never give it a background. On a tab, the button next to the profile is a `HeaderButton`. On any other screen, buttons are `Stack.Toolbar.Button` of `expo-router` with an SF Symbol, so iOS puts them on glass. Titles and back buttons are in `text`; only the selected tab has the accent.
- **A list that fills the screen** goes in `Screen` with `padded={false}` and `edges={[]}`, and has `contentInsetAdjustmentBehavior="automatic"`. It then runs under the header and the tab bar, and stops clear of them.

### On the web

- `TopBar` is on every page: the app's name, the same places as the tabs in the same order, and the person on the right. Up to 640px wide the places move behind a menu button. Never build another bar or a sidebar.
- `Page` is one centered column, 880px wide at most, with `md` at the sides and between cards. It starts with the title on the left and its actions on the right. A page that is one form has `width="form"`, and only a table has `width="wide"`.
- A page opened from another one has `back`. A page about one thing has its `picture` before the title.
- A short form opens in a `Sheet` over the page. A long one is a page of its own, with `CancelButton` next to the save button. Both ask before changes are lost.
- Buttons in a card are as wide as their words. Only a `Sheet`, a sign-in and a page with one form have a button over the full width.
- Cards that are alike sit in a grid that fills the width: `repeat(auto-fill, minmax(min(300px, 100%), 1fr))`.
- Web cards have a 1px `line` border. `Card` draws it.

- The profile and the settings are one page, "Profile and settings", opened from the person in the `TopBar`. `Profile` comes first, `Settings` below it.

### Profile

The same in every app. `Profile` keeps the order and the look; the app says who it is and which three numbers say something about them:

```tsx
<Profile
  person={person}
  stats={[{ label: 'Pieces', value: 48 }, { label: 'Fits worn', value: 12 }, { label: 'Friends', value: null }]}
  photo={{ onPick, onRemove, busy, problem }}
  signInNote="Sign in to keep your wardrobe in your account."
  onSignIn={openSignIn}
  form={<ProfileForm onSave={save} />}
  onOpenSettings={openSettings}
/>
```

- `person` is null when signed out, and undefined when it was never loaded. A number that loads is null.
- Without a username, `form` shows in place of the picture. The same `ProfileForm` is in Settings, to change them later.
- `photo.onPick` gets `'camera'` or `'library'` on the iPhone, and the file on the web. Leave `photo` out while the app cannot keep a picture.
- On the web there is no `onOpenSettings`, as the settings are below it.

### Signing in

One account opens every oev app, so every app has the same `SignIn`. The app makes the calls and answers with a code, such as `'wrong-password'`; the words are built in. For a reason that only one app has, answer `{ problem: 'In words.' }`.

- It is the first screen of a new app, before any other question. An app that also works without an account passes `onSkip`, and shows "Sign in" on the profile and in Settings later.
- A build that cannot reach accounts says so. It never hides the account without a word.

### Settings

The same in every app, on the iPhone and on the web. `Settings` keeps the order, the names and the look; the app fills it:

| Part | What goes in |
|---|---|
| `profile` | A card titled "Profile" with the `ProfileForm`, when signed in |
| Look | Built in: the seven themes, and Dark, Light or System. Never build another theme setting |
| `children` | The cards that only this app has, the most used first, then "Reminders" |
| `data` | A card titled "Your data": export, backup, checks |
| `account` | Built in: email, sign in or out, delete account. Its `children` are for lines such as "Last synced 5 minutes ago" |
| `version` | The app's name and version |

```tsx
<Settings
  profile={<SettingsCard title="Profile" icon="person"><ProfileForm {...profile} onSave={save} /></SettingsCard>}
  data={<DataCard />}
  account={{ email, onSignIn, onSignOut, onDelete }}
  version="oevFits 0.5.0"
>
  <TodayCard />
  <RemindersCard />
</Settings>
```

Card icons are outline symbols, such as `bell`, not `bell.fill`.

On the iPhone it is the whole screen, with its own `Screen`. On the web it goes below the page's title. A control that saves right away has no Save button.

Three kinds of settings, by where they are kept:

- **Of the person**, the same in every app: the theme, and dark, light or system. They are in `shared.settings` of oevDB. Something new belongs there only when it means the same in every app.
- **Of the app**, on every device of the person: such as how many outfits a day. They are in the app's own schema.
- **Of the device**: such as reminders, which each iPhone has to allow. They stay on it. Say so in the title: "Reminders on this iPhone".

### Every screen has four states

Loading, empty, failed and full. Empty says what will appear here and offers the action that fills it. Failed says what happened and offers "Try again". Both are an `EmptyState`.

## Words

- Short, plain sentences, spoken to "you". Sentence case everywhere, also on buttons and titles.
- A button names what it does: "Add a pet", "Save and add another". Never "OK", "Submit" or "Yes".
- An empty title says what is missing, "No pets yet", and the body says what to do, "Add your first pet to start."
- An error says what happened and what helps: "Check your connection and try again." No codes, no blame.
- A question before deleting names the thing: "Delete this plan?". The message says what else goes with it.
- No emoji and no exclamation marks in the interface.

## Web

`oev-design-system/web` has the same themes and components for React DOM. Import `oev-design-system/web.css` once. Never import `oev-design-system/native` on the web.

The rules above hold here too. Colors and scales are CSS variables: `--oev-accent-text`, `--oev-spacing-md`, `--oev-radius-lg`. Text is 15px, 13px for captions and 17px for headings.

| Component | Different from the iPhone |
|---|---|
| `Button` | Also `small`, and `type="submit"` for forms. For a link, use `<a className={buttonClass({ variant })}>` |
| `IconButton` | 40px on a computer, never under 44px on a touch screen |
| `Chip`, `Segmented`, `EmptyState`, `AccentThemePicker` | The same. The action of an `EmptyState` can have `href` in place of `onPress` |
| `TextField`, `Switch`, `ProfileForm`, `Avatar` | The same |
| `Profile` | Above `Settings` on one page. `photo.onPick` gets the file |
| `SignIn` | Also `logo`, and `problem` for an old link in an email. No `onCancel` or `onSkip` |
| `Card`, `Rows`, `Row`, `SearchField` | The same. `Row` also takes `href` |
| `TopBar`, `Page` | See [Layouts](#on-the-web) |
| `Sheet`, `CancelButton` | In place of a modal and its Cancel |
| `TextArea` | Several lines of ordinary words. On the iPhone a `TextField` with `multiline` |
| `LinkProvider` | Once around the app, with the link of its router |
| `Settings` | The same props. `profile`, `data` and the app's own are `Card`s. Below the page's title |
| `ConfirmDialog` | In place of `confirmDiscard`. Name the action on the button, and set `destructive` when it cannot be undone |
| `Loading` | One line with a spinner. When loading fails, show an `EmptyState` with a retry action |

Icons are your own SVGs that draw in `currentColor`, passed as elements: `icon={<Check />}`.

`useTheme()` returns the same as on the iPhone. Use it for settings and drawings; everything else reads the CSS variables.

In Next.js, a Server Component can use `Avatar`, `Card`, `Loading`, `buttonClass` and a `Chip` without `onPress`. Anything that takes a function, such as `onPress` or `onChange`, goes in a file with `'use client'`. On the server and in the first render `useTheme()` gives dark Ultraviolet, then the saved theme. The CSS variables have the saved theme from the start.

# oevDesignSystem

The design system of the oev apps: seven color themes in dark and light, a type and spacing scale, and the components that use them. It started as the look of oevFits.

- Building an app with it: read [GUIDE.md](GUIDE.md).
- Changing the library itself: read [AGENTS.md](AGENTS.md).

One package, five imports. An app only gets what it imports:

| Import | For | Needs |
|---|---|---|
| `oev-design-system/native` | iPhone apps | React Native and a few Expo packages |
| `oev-design-system/app-icon` | An iPhone app whose icon follows the theme | `expo-alternate-app-icons` |
| `oev-design-system/navigation` | The header and tab bar of an iPhone app | `expo-router` |
| `oev-design-system/web` | Web apps | React |
| `oev-design-system/tokens` | Anything | Nothing |

There is no plain `oev-design-system` import, so a web app cannot load React Native by mistake.

## Add it to an app

It is installed straight from GitHub by version tag. There is no build step: apps compile the TypeScript source.

```bash
pnpm add github:oevadee/oevDesignSystem#v0.7.0
```

### On the iPhone

The app needs iOS 27: `deploymentTarget` `27.0` in `app.json`, and a build made with Xcode 27.

```bash
pnpm expo install expo-glass-effect expo-haptics expo-image expo-system-ui react-native-safe-area-context
```

Jest skips `node_modules`, so let it compile this package. In the app's `jest` config, with the hoisted `node_modules` layout:

```json
"transformIgnorePatterns": [
  "/node_modules/(?!(.pnpm|react-native|@react-native|@react-native-community|expo|@expo|@expo-google-fonts|react-navigation|@react-navigation|standard-navigation|oev-design-system))",
  "/node_modules/react-native-reanimated/plugin/"
]
```

Then wrap the app once:

```tsx
import { ThemeProvider, type ThemeStorage } from 'oev-design-system/native';

// Made once, outside the component. Each app chooses its own keys.
const storage: ThemeStorage = {
  read: () => JSON.parse(Storage.getItemSync('theme') ?? 'null'),
  write: (change) => Storage.setItemSync('theme', JSON.stringify({ ...storage.read(), ...change })),
};

<ThemeProvider storage={storage}>{children}</ThemeProvider>
```

The header and the tab bar come from `oev-design-system/navigation`. In the root layout:

```tsx
import { Stack, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { useHeaderOptions, useNavigationTheme } from 'oev-design-system/navigation';

<NavigationThemeProvider value={useNavigationTheme()}>
  <Stack screenOptions={useHeaderOptions()} />
</NavigationThemeProvider>
```

And in the layout of the tabs:

```tsx
import { AppTabs } from 'oev-design-system/navigation';

<AppTabs
  tabs={[
    { name: 'index', label: 'Today', icon: 'sun.max', selectedIcon: 'sun.max.fill' },
    { name: 'friends', label: 'Friends', icon: 'person.2', selectedIcon: 'person.2.fill', hasNews: unseen > 0 },
  ]}
/>
```

### On the web

A web app installs the same package and needs only React. The Expo packages are optional peers, so pnpm does not install them:

```tsx
import { createThemeStore, LinkProvider, ThemeProvider } from 'oev-design-system/web';
import 'oev-design-system/web.css';

// Made once, outside the component. `variables` is only for colors of the app's own.
const theme = createThemeStore({ storageKey: 'my-app.theme' });
theme.apply();

<ThemeProvider store={theme}>
  <LinkProvider link={Link}>{children}</LinkProvider>
</ThemeProvider>
```

`LinkProvider` takes the link of the app's router, such as `next/link`. Without it, every link loads the page again.

A light theme would flash dark before the script loads. This line in the `<head>` of `index.html` prevents it:

```html
<script>try { const color = localStorage.getItem('my-app.theme-background'); if (color) document.documentElement.style.setProperty('--oev-background', color); } catch {}</script>
```

### On the web with Next.js

Next.js renders on a server first, so three things differ. Tested with Next.js 16.5 and the App Router.

The package is TypeScript source, so Next.js has to compile it:

```ts
// next.config.ts
export default { transpilePackages: ['oev-design-system'] };
```

The store goes in a client file:

```tsx
// app/theme.tsx
'use client';

import { createThemeStore, ThemeProvider } from 'oev-design-system/web';
import type { ReactNode } from 'react';

const theme = createThemeStore({ storageKey: 'my-app.theme' });
theme.apply();

export function Theme({ children }: { children: ReactNode }) {
  return <ThemeProvider store={theme}>{children}</ThemeProvider>;
}
```

The server does not know the saved theme. `themeScript` paints it before anything shows, in place of the `<head>` line above. Give it the same `storageKey` and `variables` as the store:

```tsx
// app/layout.tsx
import { themeScript } from 'oev-design-system/web';
import 'oev-design-system/web.css';

import { Theme } from './theme';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript({ storageKey: 'my-app.theme' }) }} />
        <Theme>{children}</Theme>
      </body>
    </html>
  );
}
```

`suppressHydrationWarning` is needed because the script changes `<html>` before React starts. It covers only that element.

## One theme for every app

With an account, somebody who picks Hot Pink in one app gets it in every oev app, on the iPhone and on the web. The theme is in [oevDB](https://github.com/oevadee/oevDB). Each app has `my_settings` and `save_settings` in its schema there, and passes a function that calls them:

```ts
import type { SettingsCall } from 'oev-design-system/tokens';

const call: SettingsCall = async (name, args) => {
  const { data, error } = await client.rpc(name, args);
  if (error) throw error;
  return data;
};
```

On the iPhone, `createThemeSync` goes around the storage that the app has already:

```ts
import { createThemeSync } from 'oev-design-system/native';

export const themeSync = createThemeSync({
  local: storage,
  pending: { read: () => Storage.getItemSync('theme.pending'), write: (text) => Storage.setItemSync('theme.pending', text) },
  call,
});

<ThemeProvider storage={themeSync}>{children}</ThemeProvider>
```

`read` of the local storage must give null for what was never chosen. A default that it fills in counts as a choice, and could go to the other apps.

On the web, pass it to the store: `createThemeStore({ storageKey: 'my-app.theme', call })`.

In both, say who is signed in, or nothing is shared:

```ts
client.auth.onAuthStateChange((_, session) => themeSync.setUser(session?.user.id ?? null));
```

What it does:

- Each device shows its own copy at once, also without a connection. It looks for a newer one when somebody signs in or comes back to the app, so an app that is open next to another one changes when it is next opened.
- The newest choice wins, the theme and dark or light each on its own. One made offline goes later.
- The first app that signs in passes on its theme. After that the account decides.
- An app that does not know a new theme yet keeps its own.
- What one person leaves on a device is not saved for the next one who signs in.
- A failed exchange is tried again when the app is opened, and on the web when the connection is back. Pass `onError` to log why it failed: a missing function looks like "nothing changed" otherwise.

### The app icon

An iPhone app can have an icon for each theme:

1. `pnpm expo install expo-alternate-app-icons`.
2. Add an icon per theme to `app.json`. The names are those of `appIconFor`: `HotPink`, `ElectricLime`, `CyberAqua`, `Tangerine`, `Cobalt` and `Sunshine`. Ultraviolet is the app's own icon. oevFits has an example, and a test that compares the names.
3. Put `<AppIcon />` from `oev-design-system/app-icon` inside `ThemeProvider`.
4. Build the app again. An update of the JavaScript alone does not bring new icons.

iOS lets an app change only its own icon, while it is open, and shows an alert each time. So after a new theme, the icon of each other app changes the next time that app is opened.

## Tell Claude about it

Add this to the app's `AGENTS.md`, so every Claude session follows it:

```md
- The design comes from oevDesignSystem. Read `node_modules/oev-design-system/GUIDE.md` before any UI work.
```

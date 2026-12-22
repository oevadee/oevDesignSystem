# oevDesignSystem

The design system of the oev apps: seven color themes in dark and light, a type and spacing scale, and the components that use them. It started as the look of oevFits.

- Building an app with it: read [GUIDE.md](GUIDE.md).
- Changing the library itself: read [AGENTS.md](AGENTS.md).

One package, three imports. An app only gets what it imports:

| Import | For | Needs |
|---|---|---|
| `oev-design-system/native` | iPhone apps | React Native and a few Expo packages |
| `oev-design-system/web` | Web apps | React |
| `oev-design-system/tokens` | Anything | Nothing |

There is no plain `oev-design-system` import, so a web app cannot load React Native by mistake.

## Add it to an app

It is installed straight from GitHub by version tag. There is no build step: apps compile the TypeScript source.

```bash
pnpm add github:oevadee/oevDesignSystem#v0.2.0
```

### On the iPhone

```bash
pnpm expo install expo-haptics expo-image expo-system-ui react-native-safe-area-context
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

### On the web

A web app installs the same package and needs only React. The Expo packages are optional peers, so pnpm does not install them:

```tsx
import { createThemeStore, ThemeProvider } from 'oev-design-system/web';
import 'oev-design-system/web.css';

// Made once, outside the component. `variables` is only for colors of the app's own.
const theme = createThemeStore({ storageKey: 'my-app.theme' });
theme.apply();

<ThemeProvider store={theme}>{children}</ThemeProvider>
```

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

## Tell Claude about it

Add this to the app's `AGENTS.md`, so every Claude session follows it:

```md
- The design comes from oevDesignSystem. Read `node_modules/oev-design-system/GUIDE.md` before any UI work.
```

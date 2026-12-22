# oevDesignSystem

The design system of the oev apps: seven color themes in dark and light, a type and spacing scale, and the components that use them. It started as the look of oevFits.

- Building an app with it: read [GUIDE.md](GUIDE.md).
- Changing the library itself: read [AGENTS.md](AGENTS.md).

## Add it to an app

It is installed straight from GitHub by version tag. There is no build step: apps compile the TypeScript source.

```bash
pnpm add github:oevadee/oevDesignSystem#v0.1.0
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
import { ThemeProvider, type ThemeStorage } from 'oev-design-system';

// Made once, outside the component. Each app chooses its own keys.
const storage: ThemeStorage = {
  read: () => JSON.parse(Storage.getItemSync('theme') ?? 'null'),
  write: (change) => Storage.setItemSync('theme', JSON.stringify({ ...storage.read(), ...change })),
};

<ThemeProvider storage={storage}>{children}</ThemeProvider>
```

And add this to the app's `AGENTS.md`, so every Claude session follows it:

```md
- The design comes from oevDesignSystem. Read `node_modules/oev-design-system/GUIDE.md` before any UI work.
```

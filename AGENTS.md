# oevDesignSystem

Shared design system for the oev apps (oevFits, oevBody, oevPets). Expo SDK 58, TypeScript, iPhone with iOS 27+.

- [GUIDE.md](GUIDE.md) is what app builders read. Change it in the same pull request as the component it describes.
- `src/tokens/` holds plain values, the theme sync, and the rules and words that the forms of both halves share, and is also used on the web. It must never import React Native or Expo.
- `src/native/` is the iPhone half. It never reaches `src/web/`.
- `src/web/` is the React DOM half. It reaches only React and the tokens, and `src/web/boundaries.test.ts` checks that. Its look is in `web.css`, where every class starts with `oev-`. Keep names and props the same as on the iPhone where both have a component.
- `src/web/` is also rendered on a server by Next.js. Never touch `window` or `document` while a file loads or a component renders. A file that uses hooks or context starts with `'use client'`, and no other file does: `src/web/server.test.tsx` checks both.
- `src/tokens/sync.ts` calls `my_settings` and `save_settings` of [oevDB](https://github.com/oevadee/oevDB). Change both sides together, and keep old apps working.
- `src/native/appIcon/` has its own import, as it needs `expo-alternate-app-icons`. `src/native/index.ts` must never reach it.
- `src/native/navigation/` has its own import too, as it needs `expo-router`.
- Nothing app-specific belongs here: no storage keys, no clothes, no food. Apps pass those in or keep them.
- A new component needs a use in two apps, or a clear second one coming.
- Every theme passes 4.5:1 contrast. `src/tokens/colors.test.ts` guards this: never loosen it.
- Never add a `prepare`, `prepack` or `install` script (so no Husky). pnpm would then refuse to install the package from GitHub. `pnpm install` turns on the hooks in `.githooks/` instead.
- Packages with native code are peer dependencies, so an app has only one copy. They are marked optional, so a web app installs none of them.
- The apps need iOS 27, so nothing needs a fallback for an older iOS. Glass still needs one for Reduce Transparency: `Glass` has it.
- Use pnpm. Before finishing: `pnpm typecheck && pnpm test`.

## Commits and branches

- Conventional Commits, with the part that changed as the scope: `feat(tokens): …`, `fix(components): …`, `feat(theme): …`, `docs: …`, `chore: …`. commitlint checks them in the commit hook and on every pull request.
- One commit is one idea. A new component, its test and its line in the guide go together; a color change goes on its own.
- Name a branch after what it delivers: `feat/<name>`, `fix/<name>`, `docs/<name>`, `chore/<name>`. Never `claude/…`.
- One branch and pull request per topic, always from the latest `main`.
- Say why in the body when the subject does not make it obvious. Mark a change that breaks apps with `!`, such as `feat(theme)!: …`.

## Releasing

Apps pin a tag, so nothing changes in an app until it moves to a new one. After a merge, bump `version` in `package.json` and push a matching tag, such as `v0.2.0`. A change that alters how existing screens look or a prop's name is a new minor version, and says so in the release notes.

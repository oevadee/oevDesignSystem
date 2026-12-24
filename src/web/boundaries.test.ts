import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const src = join(__dirname, '..');

/** Every file and package that an entry reaches, by following its imports. */
function reachable(entry: string): { files: Set<string>; packages: Set<string> } {
  const files = new Set<string>();
  const packages = new Set<string>();
  const visit = (file: string) => {
    if (files.has(file)) return;
    files.add(file);
    for (const [, from] of readFileSync(file, 'utf8').matchAll(/(?:from|import|require\()\s*'([^']+)'/g)) {
      if (!from!.startsWith('.')) {
        packages.add(from!);
        continue;
      }
      const base = join(dirname(file), from!);
      const found = [`${base}.ts`, `${base}.tsx`, join(base, 'index.ts')].find(existsSync);
      if (!found) throw new Error(`Cannot follow ${from} in ${file}`);
      visit(found);
    }
  };
  visit(join(src, entry));
  return { files: new Set([...files].map((file) => relative(src, file))), packages };
}

test('the web entry reaches only React, never React Native or Expo', () => {
  const { files, packages } = reachable('web/index.ts');
  expect([...packages]).toEqual(['react']);
  expect([...files].filter((file) => !/^(web|tokens)\//.test(file))).toEqual([]);
});

test('the tokens reach no package', () => {
  expect([...reachable('tokens/index.ts').packages]).toEqual([]);
});

test('the native entry never reaches the web half', () => {
  const { files, packages } = reachable('native/index.ts');
  expect(packages).toContain('react-native');
  expect([...files].filter((file) => file.startsWith('web/'))).toEqual([]);
  // Only in `app-icon` and `navigation`, so an app without them still builds.
  expect(packages).not.toContain('expo-alternate-app-icons');
  expect([...packages].filter((name) => name.startsWith('expo-router'))).toEqual([]);
});

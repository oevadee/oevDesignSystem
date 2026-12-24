import { screen, userEvent } from '@testing-library/react-native';
import { Stack, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';

import { paletteFor, ThemeProvider } from '../theme';

import { AppTabs, TabStack, useHeaderOptions, useNavigationTheme } from '.';

jest.mock('expo-system-ui', () => ({ setBackgroundColorAsync: async () => {} }));

const colors = paletteFor('ultraviolet', 'dark');
let options: ReturnType<typeof useHeaderOptions>;
let theme: ReturnType<typeof useNavigationTheme>;

function Root() {
  options = useHeaderOptions();
  theme = useNavigationTheme();
  return (
    <NavigationThemeProvider value={theme}>
      <Stack screenOptions={options} />
    </NavigationThemeProvider>
  );
}

test('the tabs and the header take the theme, and leave the background to iOS', async () => {
  await renderRouter({
    _layout: () => <ThemeProvider><Root /></ThemeProvider>,
    '(tabs)/_layout': () => (
      <AppTabs
        tabs={[
          { name: 'index', label: 'Today', icon: 'sun.max', selectedIcon: 'sun.max.fill' },
          { name: 'friends', label: 'Friends', icon: 'person.2', hasNews: true },
        ]}
      />
    ),
    '(tabs)/index': () => <Text>What matters now</Text>,
    '(tabs)/friends': () => <Text>Nobody yet</Text>,
  });
  expect(screen.getByText('What matters now')).toBeOnTheScreen();
  expect(options).not.toHaveProperty('headerStyle');
  expect(options).not.toHaveProperty('headerTransparent');
  expect(theme.dark).toBe(true);
  expect(theme.colors).toMatchObject({ primary: colors.accentText, background: colors.background, text: colors.text });
});

test('every tab has its title and the profile in the header', async () => {
  const onPress = jest.fn();
  await renderRouter({
    _layout: () => <ThemeProvider><TabStack title="Today" profile={{ onPress }} action={<Text>Activity</Text>} /></ThemeProvider>,
    index: () => <Text>What matters now</Text>,
  });
  expect(screen.getByText('What matters now')).toBeOnTheScreen();
  expect(screen.getByText('Activity')).toBeOnTheScreen();
  await userEvent.press(screen.getByRole('button', { name: 'Profile' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

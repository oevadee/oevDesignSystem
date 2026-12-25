import { act, screen, userEvent } from '@testing-library/react-native';
import { Stack, useRouter, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { Alert, Pressable, Text } from 'react-native';

import { paletteFor, ThemeProvider } from '../theme';

import { AppTabs, TabStack, useConfirmDiscard, useHeaderOptions, useModalOptions, useNavigationTheme } from '.';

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

let form = { isChanged: false, save: () => {} };
function Form() {
  const router = useRouter();
  const leave = useConfirmDiscard(form.isChanged);
  form.save = () => leave(() => router.back());
  return <Pressable accessibilityRole="button" accessibilityLabel="Save" onPress={form.save}><Text>Form</Text></Pressable>;
}
function Modals() {
  const modal = useModalOptions();
  return (
    <Stack>
      <Stack.Screen name="index" />
      <Stack.Screen name="form" options={modal('New food')} />
    </Stack>
  );
}
const openForm = async (isChanged: boolean) => {
  form.isChanged = isChanged;
  await renderRouter(
    { _layout: { unstable_settings: { initialRouteName: 'index' }, default: () => <ThemeProvider><Modals /></ThemeProvider> }, index: () => <Text>Foods</Text>, form: Form },
    { initialUrl: '/form' },
  );
};

test('Cancel closes a form that has no changes', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await openForm(false);
  await userEvent.press(screen.getByRole('button', { name: 'Cancel' }));
  expect(alert).not.toHaveBeenCalled();
  expect(screen).toHavePathname('/');
});

test('Cancel asks when there are changes, and saving does not', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await openForm(true);
  await userEvent.press(screen.getByRole('button', { name: 'Cancel' }));
  expect(screen).toHavePathname('/form');
  expect(alert.mock.lastCall![0]).toBe('Discard your changes?');
  alert.mockClear();
  await userEvent.press(screen.getByRole('button', { name: 'Save' }));
  expect(alert).not.toHaveBeenCalled();
  expect(screen).toHavePathname('/');
});

test('Discard does nothing once saving has closed the form behind the question', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  form.isChanged = true;
  let open = () => {};
  const Foods = () => {
    const router = useRouter();
    open = () => router.push('/form');
    return <Text>Foods</Text>;
  };
  const Home = () => {
    const router = useRouter();
    return <Pressable accessibilityRole="button" accessibilityLabel="Foods" onPress={() => router.push('/list')}><Text>Home</Text></Pressable>;
  };
  await renderRouter({ _layout: () => <ThemeProvider><Modals /></ThemeProvider>, index: Home, list: Foods, form: Form });
  await userEvent.press(screen.getByRole('button', { name: 'Foods' }));
  await act(async () => open());
  await userEvent.press(screen.getByRole('button', { name: 'Cancel' }));
  await act(async () => form.save());
  expect(screen).toHavePathname('/list');
  await act(async () => alert.mock.lastCall![2]![1]!.onPress!());
  expect(screen).toHavePathname('/list');
});

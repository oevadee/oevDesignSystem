import { render, screen, userEvent } from '@testing-library/react-native';
import { Alert, Appearance } from 'react-native';

import { ThemeProvider } from '../theme';

import { confirmDeleteAccount, Settings, Text } from '.';

jest.mock('expo-system-ui', () => ({ setBackgroundColorAsync: async () => {} }));
jest.spyOn(Appearance, 'setColorScheme').mockImplementation(() => {});

test('every app has the same order, with its own cards in the middle', async () => {
  await render(
    <Settings profile={<Text>Profile here</Text>} data={<Text>Data here</Text>} account={{ email: 'ana@example.com', onSignOut: () => {} }} version="oevFits 0.5.0">
      <Text>Own card</Text>
    </Settings>,
    { wrapper: ThemeProvider },
  );
  const words = screen.getAllByText(/^(Profile here|Look|Own card|Data here|Account|oevFits 0\.5\.0)$/).map((node) => node.props.children);
  expect(words).toEqual(['Profile here', 'Look', 'Own card', 'Data here', 'Account', 'oevFits 0.5.0']);
});

test('changes the look, and says that it counts everywhere only when signed in', async () => {
  const user = userEvent.setup();
  const view = await render(<Settings account={{ email: null, signInNote: 'The coach needs an account.' }} />, { wrapper: ThemeProvider });
  await user.press(screen.getByRole('radio', { name: 'Light' }));
  expect(screen.getByRole('radio', { name: 'Light' })).toBeChecked();
  await user.press(screen.getByRole('radio', { name: 'Hot Pink' }));
  expect(screen.getByRole('radio', { name: 'Hot Pink' })).toBeChecked();
  expect(screen.getByText('The coach needs an account.')).toBeTruthy();
  expect(screen.queryByText(/every oev app/)).toBeNull();

  await view.rerender(<Settings account={{ email: 'ana@example.com' }} />);
  expect(screen.getByText(/every oev app/)).toBeTruthy();
});

test('offers only what fits: signing in, or signing out and deleting', async () => {
  const user = userEvent.setup();
  const [onSignIn, onSignOut, onDelete] = [jest.fn(), jest.fn(), jest.fn()];
  const actions = { onSignIn, onSignOut, onDelete };
  const view = await render(<Settings account={{ email: null, ...actions }} />, { wrapper: ThemeProvider });
  await user.press(screen.getByRole('button', { name: 'Sign in' }));
  expect(onSignIn).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('button', { name: 'Delete account' })).toBeNull();

  await view.rerender(<Settings account={{ email: 'ana@example.com', problem: 'Try again.', ...actions }} />);
  expect(screen.queryByRole('button', { name: 'Sign in' })).toBeNull();
  expect(screen.getByRole('alert')).toHaveTextContent('Try again.');
  await user.press(screen.getByRole('button', { name: 'Sign out' }));
  await user.press(screen.getByRole('button', { name: 'Delete account' }));
  expect([onSignOut, onDelete].map((mock) => mock.mock.calls.length)).toEqual([1, 1]);

  await view.rerender(<Settings account={{ email: 'ana@example.com', busy: 'deleting', ...actions }} />);
  expect(screen.getByRole('button', { name: 'Sign out' })).toBeDisabled();
});

test.each([
  [null, ['Cancel', 'Delete account'], 1, 'this-app'],
  [[], ['Cancel', 'Delete account'], 0, 'cancel'],
  [['oevBody', 'oevPets'], ['Delete only oevFits', 'Delete oevBody and oevPets too', 'Cancel'], 1, 'everywhere'],
] as const)('asks how much to delete with other apps %j', async (others, labels, pressed, answer) => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const asked = confirmDeleteAccount({ app: 'oevFits', message: 'Your clothes go.', others });
  const buttons = alert.mock.lastCall![2]!;
  expect(buttons.map(({ text }) => text)).toEqual(labels);
  buttons[pressed]!.onPress!();
  expect(await asked).toBe(answer);
});

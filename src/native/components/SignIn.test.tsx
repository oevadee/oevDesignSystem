import { render, screen, userEvent } from '@testing-library/react-native';

import { ThemeProvider } from '../theme';

import { SignIn, type SignInProps } from '.';

jest.mock('expo-system-ui', () => ({ setBackgroundColorAsync: async () => {} }));

const start = async (props: Partial<SignInProps> = {}) => {
  const calls = {
    onSignIn: jest.fn().mockResolvedValue('ok'),
    onSignUp: jest.fn().mockResolvedValue('confirm'),
    onForgot: jest.fn().mockResolvedValue('sent'),
    onDone: jest.fn(),
  };
  await render(<SignIn app="oevBody" {...calls} {...props} />, { wrapper: ThemeProvider });
  const user = userEvent.setup();
  return { ...calls, user, press: (name: string) => user.press(screen.getByRole('button', { name })) };
};

test('checks what was typed, and signs in', async () => {
  const { onSignIn, onDone, user, press } = await start();
  expect(screen.getByRole('header', { name: 'Welcome to oevBody' })).toBeTruthy();
  await press('Sign in');
  expect(screen.getAllByRole('alert')).toHaveLength(2);
  expect(onSignIn).not.toHaveBeenCalled();

  await user.type(screen.getByLabelText('Email'), ' ana@example.com ');
  await user.type(screen.getByLabelText('Password'), 'old');
  onSignIn.mockResolvedValueOnce('wrong-password').mockResolvedValueOnce({ problem: 'Not on this phone.' }).mockRejectedValueOnce(new Error());
  for (const words of ['The email or password is not right.', 'Not on this phone.', 'There is no answer right now. Try again later.']) {
    await press('Sign in');
    expect(screen.getByRole('alert')).toHaveTextContent(words);
  }
  expect(onDone).not.toHaveBeenCalled();
  await press('Sign in');
  expect(onSignIn).toHaveBeenLastCalledWith('ana@example.com', 'old');
  expect(onDone).toHaveBeenCalledTimes(1);
});

test('creates an account, which waits for the email', async () => {
  const { onSignUp, onDone, user, press } = await start({ email: 'ana@example.com' });
  await press('Create an account');
  await user.type(screen.getByLabelText('Password'), 'short');
  await press('Create account');
  expect(screen.getByRole('alert')).toHaveTextContent('Use at least 8 characters.');
  await user.type(screen.getByLabelText('Password'), 'er now');
  await press('Create account');
  expect(onSignUp).toHaveBeenCalledWith('ana@example.com', 'shorter now');
  expect(screen.getByText(/Almost there/)).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Sign in' })).toBeTruthy();
  expect(onDone).not.toHaveBeenCalled();
});

test('sends a link for a forgotten password', async () => {
  const { onForgot, user, press } = await start();
  await press('Forgot password?');
  expect(screen.getByRole('alert')).toHaveTextContent(/Type your email first/);
  await user.type(screen.getByLabelText('Email'), 'ana@example.com');
  await press('Forgot password?');
  expect(onForgot).toHaveBeenCalledWith('ana@example.com');
  expect(screen.getByText(/a link is on its way/)).toBeTruthy();
});

test('can be left out or closed, where the app allows it', async () => {
  const [onSkip, onCancel] = [jest.fn(), jest.fn()];
  const { press } = await start({ onSkip, onCancel });
  expect(screen.getByRole('header', { name: 'Sign in' })).toBeTruthy();
  await press('Not now');
  await press('Cancel');
  expect([onSkip, onCancel].map((mock) => mock.mock.calls.length)).toEqual([1, 1]);
});

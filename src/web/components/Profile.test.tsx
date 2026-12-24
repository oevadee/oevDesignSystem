import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Avatar, Profile, ProfileForm, SignIn } from '.';

const ana = { id: 'ana-id', name: 'Ana', username: 'ana.k' };

test('Profile shows who it is and the numbers, and hands over a picked photo', async () => {
  const [onPick, onRemove] = [jest.fn(), jest.fn()];
  const view = render(<Profile person={ana} stats={[{ label: 'Pets', value: 2 }]} photo={{ onPick, onRemove }} />);
  expect(screen.getByRole('heading', { name: 'Ana' })).toBeTruthy();
  expect(screen.getByText('@ana.k')).toBeTruthy();
  expect(screen.getByRole('definition').textContent).toBe('2');
  const file = new File(['x'], 'me.jpg', { type: 'image/jpeg' });
  await userEvent.upload(screen.getByLabelText('Photo'), file);
  expect(onPick).toHaveBeenCalledWith(file);

  view.rerender(<Profile person={{ ...ana, pictureUrl: 'a.jpg' }} photo={{ onPick, onRemove, problem: 'Try again.' }} />);
  await userEvent.click(screen.getByRole('button', { name: 'Remove photo' }));
  expect(onRemove).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('alert').textContent).toBe('Try again.');
});

test('Profile asks somebody new for a username', () => {
  const nobody = { id: 'x', name: null, username: null };
  const view = render(<Profile person={nobody} form={<ProfileForm onSave={async () => 'ok'} />} />);
  expect(screen.getByLabelText('Username')).toBeTruthy();
  view.rerender(<Profile person={undefined} />);
  expect(screen.getByText(/loads when you are online/)).toBeTruthy();
});

test('ProfileForm checks, cleans and saves', async () => {
  const onSave = jest.fn().mockResolvedValueOnce('taken').mockResolvedValue('ok');
  render(<ProfileForm name="Ana" onSave={onSave} />);
  await userEvent.type(screen.getByLabelText('Username'), 'a b{enter}');
  expect(screen.getByRole('alert').textContent).toMatch(/3 to 20/);
  await userEvent.clear(screen.getByLabelText('Username'));
  await userEvent.type(screen.getByLabelText('Username'), '@Ana{enter}');
  expect(onSave).toHaveBeenCalledWith({ name: 'Ana', username: 'ana' });
  expect(screen.getByRole('alert').textContent).toMatch(/already has/);
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(screen.getByRole('button', { name: 'Saved' })).toBeTruthy();
});

test('SignIn signs in, creates an account and sends a link', async () => {
  const onSignIn = jest.fn().mockResolvedValueOnce('offline').mockResolvedValue('ok');
  const onSignUp = jest.fn().mockResolvedValue('confirm');
  const onForgot = jest.fn().mockResolvedValue('sent');
  const onDone = jest.fn();
  render(<SignIn app="oevPets" problem="That link is too old." {...{ onSignIn, onSignUp, onForgot, onDone }} />);
  expect(screen.getByRole('heading', { name: 'Welcome to oevPets' })).toBeTruthy();
  expect(screen.getByRole('alert').textContent).toBe('That link is too old.');

  await userEvent.click(screen.getByRole('button', { name: 'Forgot password?' }));
  expect(onForgot).not.toHaveBeenCalled();
  await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com');
  await userEvent.click(screen.getByRole('button', { name: 'Forgot password?' }));
  expect(screen.getByRole('status').textContent).toMatch(/on its way/);

  await userEvent.click(screen.getByRole('button', { name: 'Create an account' }));
  await userEvent.type(screen.getByLabelText('Password'), 'long enough{enter}');
  expect(onSignUp).toHaveBeenCalledWith('ana@example.com', 'long enough');
  expect(screen.getByRole('status').textContent).toMatch(/Almost there/);

  await userEvent.type(screen.getByLabelText('Password'), 'old{enter}');
  expect(screen.getByRole('alert').textContent).toMatch(/No connection/);
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(onDone).toHaveBeenCalledTimes(1);
});

test('Avatar shows a person when there is no name', () => {
  const view = render(<Avatar name="" seed="x" />);
  expect(view.container.querySelector('svg')).toBeTruthy();
  view.rerender(<Avatar name="@ana" seed="x" />);
  expect(view.container.textContent).toBe('A');
  expect(view.container.querySelector('svg')).toBeNull();
});

test('Avatar falls back to the letter when the picture does not load, and tries a new one', () => {
  const view = render(<Avatar name="Ana" url="old.jpg" />);
  fireEvent.error(view.container.querySelector('img')!);
  expect(view.container.textContent).toBe('A');
  view.rerender(<Avatar name="Ana" url="new.jpg" />);
  expect(view.container.querySelector('img')!.getAttribute('src')).toBe('new.jpg');
});

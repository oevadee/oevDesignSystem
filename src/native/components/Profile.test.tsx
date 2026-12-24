import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';
import { ActionSheetIOS } from 'react-native';

import { ThemeProvider } from '../theme';

import { Avatar, Profile, ProfileButton, ProfileForm, Switch, Text, type ProfileProps } from '.';

jest.mock('expo-system-ui', () => ({ setBackgroundColorAsync: async () => {} }));

const ana = { id: 'ana-id', name: 'Ana', username: 'ana.k' };
const show = (props: Partial<ProfileProps>) =>
  render(<Profile person={ana} onOpenSettings={() => {}} {...props} />, { wrapper: ThemeProvider });

test('shows who it is, the numbers, and the way into Settings', async () => {
  const onOpenSettings = jest.fn();
  await show({
    stats: [{ label: 'Pets', value: 2 }, { label: 'Walks', value: null }],
    attention: 'cloud sync needs you',
    onOpenSettings,
  });
  expect(screen.getByText('Ana')).toBeTruthy();
  expect(screen.getByText('@ana.k')).toBeTruthy();
  expect(screen.getByLabelText('Pets: 2')).toBeTruthy();
  expect(screen.getByLabelText('Walks: loading')).toBeTruthy();
  expect(screen.queryByRole('button', { name: /photo/ })).toBeNull(); // This app cannot keep one yet.
  await userEvent.press(screen.getByRole('button', { name: 'Settings, cloud sync needs you' }));
  expect(onOpenSettings).toHaveBeenCalledTimes(1);
});

test('asks where a new picture comes from', async () => {
  const [onPick, onRemove] = [jest.fn(), jest.fn()];
  const sheet = jest.spyOn(ActionSheetIOS, 'showActionSheetWithOptions').mockImplementation(() => {});
  const view = await show({ photo: { onPick, onRemove } });
  expect(screen.queryByRole('button', { name: 'Remove photo' })).toBeNull();
  await userEvent.press(screen.getByRole('button', { name: 'Add photo' }));
  const answer = sheet.mock.lastCall![1];
  answer(2);
  expect(onPick).not.toHaveBeenCalled();
  answer(1);
  expect(onPick).toHaveBeenCalledWith('library');

  await view.rerender(
    <Profile person={{ ...ana, pictureUrl: 'https://example.com/a.jpg' }} photo={{ onPick, onRemove, problem: 'Try again.' }} onOpenSettings={() => {}} />,
  );
  expect(screen.getByRole('button', { name: 'Change photo' })).toBeTruthy();
  expect(screen.getByRole('alert')).toHaveTextContent('Try again.');
  await userEvent.press(screen.getByRole('button', { name: 'Remove photo' }));
  expect(onRemove).toHaveBeenCalledTimes(1);
});

test('signed out, never loaded, and without a username', async () => {
  const onSignIn = jest.fn();
  const view = await show({ person: null, signInNote: 'Keep your pets in your account.', onSignIn });
  await userEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  expect(onSignIn).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('button', { name: 'Settings' })).toBeTruthy();

  await view.rerender(<Profile person={undefined} onOpenSettings={() => {}} />);
  expect(screen.getByText('Your profile loads when you are online.')).toBeTruthy();

  const nobody = { id: 'x', name: 'x@example.com', username: null };
  await view.rerender(<Profile person={nobody} form={<Text>Form here</Text>} onOpenSettings={() => {}} />);
  expect(screen.getByText('Form here')).toBeTruthy();
  await view.rerender(<Profile person={nobody} onOpenSettings={() => {}} />);
  expect(screen.getByText('x@example.com')).toBeTruthy();
});

test('the profile button says when something needs the person', async () => {
  const onPress = jest.fn();
  const view = await render(<ProfileButton onPress={onPress} />, { wrapper: ThemeProvider });
  await userEvent.press(screen.getByRole('button', { name: 'Profile' }));
  expect(onPress).toHaveBeenCalledTimes(1);
  await view.rerender(<ProfileButton person={ana} attention="cloud sync needs you" onPress={onPress} />);
  expect(screen.getByRole('button', { name: 'Profile, cloud sync needs you' })).toBeTruthy();
});

test('somebody without a name or username has a person in place of a letter', async () => {
  const view = await render(<Avatar name="" seed="x" />, { wrapper: ThemeProvider });
  expect(JSON.stringify(view.toJSON())).toContain('person.fill');
  await view.rerender(<Avatar name="@ana" seed="x" />);
  expect(screen.getByText('A', { includeHiddenElements: true })).toBeTruthy();
  expect(JSON.stringify(view.toJSON())).not.toContain('person.fill');
});

test('a picture that does not load makes way for the letter, and a new one is tried', async () => {
  const view = await render(<Avatar name="Ana" url="https://example.com/old.jpg" />, { wrapper: ThemeProvider });
  const picture = () => screen.queryByTestId('picture', { includeHiddenElements: true });
  await fireEvent(picture()!, 'error', { nativeEvent: { error: 'gone' } });
  expect(picture()).toBeNull();
  expect(screen.getByText('A', { includeHiddenElements: true })).toBeTruthy();
  await view.rerender(<Avatar name="Ana" url="https://example.com/new.jpg" />);
  expect(picture()).toBeTruthy();
});

test('the form checks, cleans and saves the name and username', async () => {
  const user = userEvent.setup();
  const onSave = jest.fn().mockResolvedValueOnce('taken').mockRejectedValueOnce(new Error('no')).mockResolvedValue('ok');
  const view = await render(<ProfileForm onSave={onSave} />, { wrapper: ThemeProvider });
  await user.press(screen.getByRole('button', { name: 'Save' }));
  expect(screen.getAllByRole('alert')).toHaveLength(2);
  expect(onSave).not.toHaveBeenCalled();

  // Loaded only now.
  await view.rerender(<ProfileForm name="Ana" username="ana" onSave={onSave} />);
  expect(screen.getByLabelText('Name')).toHaveDisplayValue('Ana');
  await user.clear(screen.getByLabelText('Username'));
  await user.type(screen.getByLabelText('Username'), '@Ana.K ');
  await user.press(screen.getByRole('button', { name: 'Save' }));
  expect(onSave).toHaveBeenCalledWith({ name: 'Ana', username: 'ana.k' });
  expect(screen.getByRole('alert')).toHaveTextContent('Somebody already has this username.');
  await user.press(screen.getByRole('button', { name: 'Save' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Could not save. Try again later.');
  await user.press(screen.getByRole('button', { name: 'Save' }));
  expect(screen.getByRole('button', { name: 'Saved' })).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
});

test('a switch says its label and note', async () => {
  const onChange = jest.fn();
  await render(<Switch label="Weekly outfit" note="On Sunday" value={false} onChange={onChange} />, { wrapper: ThemeProvider });
  const control = screen.getByRole('switch', { name: 'Weekly outfit' });
  expect(control.props.accessibilityHint).toBe('On Sunday');
});

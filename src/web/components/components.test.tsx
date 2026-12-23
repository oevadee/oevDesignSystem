import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import { createThemeStore, ThemeProvider } from '../theme';
import { mockDevice } from '../testing';

import { AccentThemePicker, Button, Chip, ConfirmDialog, IconButton, Segmented, Settings, Switch, TextField } from '.';

// jsdom has <dialog>, but cannot open one.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
};

test('Button calls onPress, and not while loading', async () => {
  const onPress = jest.fn();
  const view = render(<Button label="Save" onPress={onPress} />);
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(onPress).toHaveBeenCalledTimes(1);
  expect(onPress).toHaveBeenCalledWith();

  view.rerender(<Button label="Save" onPress={onPress} loading />);
  await userEvent.click(screen.getByRole('button', { name: 'Save', busy: true }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('Button submits a form only when asked to', async () => {
  const onSubmit = jest.fn((event: { preventDefault: () => void }) => event.preventDefault());
  render(
    <form onSubmit={onSubmit}>
      <Button label="Other" />
      <Button label="Send" type="submit" />
    </form>,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Other' }));
  expect(onSubmit).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('button', { name: 'Send' }));
  expect(onSubmit).toHaveBeenCalledTimes(1);
});

test('IconButton has its label as its name', () => {
  render(<IconButton icon={<svg />} label="Delete the plan" caption="Delete" showLabel onPress={() => {}} />);
  expect(screen.getByRole('button', { name: 'Delete the plan' })).toBeTruthy();
  expect(screen.getByText('Delete')).toBeTruthy();
});

test('Chip is a button only when it does something', () => {
  const view = render(<Chip label="Shoes" count={3} />);
  expect(screen.queryByRole('button')).toBeNull();
  view.rerender(<Chip label="Shoes" selected onPress={() => {}} />);
  expect(screen.getByRole('button', { name: 'Shoes', pressed: true })).toBeTruthy();
});

test('Segmented works with the arrow keys', async () => {
  function Example() {
    const [value, setValue] = useState<'a' | 'b'>('a');
    return <Segmented label="Letter" options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]} value={value} onChange={setValue} />;
  }
  render(<Example />);
  await userEvent.tab();
  await userEvent.keyboard('{ArrowRight}');
  expect(screen.getByRole('radio', { name: 'B', checked: true })).toBeTruthy();
});

test('TextField ties its label and error to the box', async () => {
  const onChangeText = jest.fn();
  render(<TextField label="Username" note="Friends see this" error="Taken" onChangeText={onChangeText} />);
  const box = screen.getByRole('textbox', { name: 'Username', description: 'Taken' });
  expect(box.getAttribute('aria-invalid')).toBe('true');
  await userEvent.type(box, 'a');
  expect(onChangeText).toHaveBeenCalledWith('a');
});

test('Switch reports the other value', async () => {
  const onChange = jest.fn();
  render(<Switch label="Reminders" note="Every morning" value={false} onChange={onChange} />);
  await userEvent.click(screen.getByRole('switch', { name: 'Reminders', checked: false }));
  expect(onChange).toHaveBeenCalledWith(true);
});

test('ConfirmDialog opens on Cancel and only confirms when asked to', async () => {
  const onConfirm = jest.fn();
  const onCancel = jest.fn();
  const props = { title: 'Delete it?', confirmLabel: 'Delete', destructive: true, onConfirm, onCancel };
  const view = render(<ConfirmDialog open={false} {...props} />);
  expect(screen.queryByRole('dialog')).toBeNull();

  view.rerender(<ConfirmDialog open {...props} />);
  const dialog = screen.getByRole<HTMLDialogElement>('dialog', { name: 'Delete it?' });
  dialog.dispatchEvent(new Event('cancel', { cancelable: true })); // Escape
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(dialog.open).toBe(true); // Until the app says otherwise.
  await userEvent.click(dialog); // The backdrop
  expect(onCancel).toHaveBeenCalledTimes(2);
  expect(onConfirm).not.toHaveBeenCalled();

  await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
  expect(onConfirm).toHaveBeenCalledTimes(1);

  view.rerender(<ConfirmDialog open={false} {...props} />);
  expect(dialog.open).toBe(false);
});

test('AccentThemePicker offers every theme and applies the one picked', async () => {
  mockDevice('dark');
  const store = createThemeStore({ storageKey: 'app.theme' });
  render(
    <ThemeProvider store={store}>
      <AccentThemePicker />
    </ThemeProvider>,
  );
  expect(screen.getAllByRole('radio')).toHaveLength(7);
  await userEvent.click(screen.getByRole('radio', { name: 'Hot Pink' }));
  expect(store.get().accentTheme).toBe('hotPink');
});

test('Settings has the order of the iPhone, and changes the look', async () => {
  mockDevice('dark');
  const store = createThemeStore({ storageKey: 'app.settings' });
  const onSignOut = jest.fn();
  const view = render(
    <ThemeProvider store={store}>
      <Settings
        profile={<h2>Profile</h2>}
        data={<h2>Your data</h2>}
        account={{ email: 'ana@example.com', onSignIn: () => {}, onSignOut, onDelete: () => {}, busy: 'deleting' }}
      >
        <h2>Own card</h2>
      </Settings>
    </ThemeProvider>,
  );
  expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual(['Profile', 'Look', 'Own card', 'Your data', 'Account']);
  await userEvent.click(screen.getByRole('radio', { name: 'Light' }));
  await userEvent.click(screen.getByRole('radio', { name: 'Tangerine' }));
  expect(store.get()).toMatchObject({ preference: 'light', accentTheme: 'tangerine' });
  expect(screen.getByRole('button', { name: 'Sign out' })).toHaveProperty('disabled', true);
  expect(screen.queryByRole('button', { name: 'Sign in' })).toBeNull();

  view.rerender(<ThemeProvider store={store}><Settings account={{ email: null, onSignIn: () => {} }} /></ThemeProvider>);
  expect(screen.getByRole('button', { name: 'Sign in' })).toBeTruthy();
  expect(screen.queryByText(/every oev app/)).toBeNull();
});

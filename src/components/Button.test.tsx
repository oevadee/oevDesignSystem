import { render, screen, userEvent } from '@testing-library/react-native';

import { paletteFor, ThemeProvider } from '../theme';

import { Button } from './Button';

jest.mock('expo-system-ui', () => ({ setBackgroundColorAsync: async () => {} }));

test('calls onPress, and not while loading', async () => {
  const onPress = jest.fn();
  const user = userEvent.setup();
  const view = await render(<Button label="Save" onPress={onPress} />, { wrapper: ThemeProvider });
  await user.press(screen.getByRole('button', { name: 'Save' }));
  expect(onPress).toHaveBeenCalledTimes(1);

  await view.rerender(<Button label="Save" onPress={onPress} loading />);
  await user.press(screen.getByRole('button', { name: 'Save', busy: true }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('a quiet label uses the readable accent, not the fill', async () => {
  await render(<Button label="More" variant="quiet" onPress={() => {}} />, { wrapper: ThemeProvider });
  expect(screen.getByText('More')).toHaveStyle({ color: paletteFor('ultraviolet', 'dark').accentText });
});

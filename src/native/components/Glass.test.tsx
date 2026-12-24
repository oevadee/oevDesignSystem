import { act, render, screen, userEvent } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { paletteFor, ThemeProvider } from '../theme';

import { Button } from './Button';
import { IconButton } from './IconButton';

jest.mock('expo-system-ui', () => ({ setBackgroundColorAsync: async () => {} }));
jest.mock('expo-glass-effect', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { GlassView: (props: object) => <View testID="glass" {...props} /> };
});

const { accent } = paletteFor('ultraviolet', 'dark');
const reduce = jest.spyOn(AccessibilityInfo, 'isReduceTransparencyEnabled');

beforeEach(() => reduce.mockResolvedValue(false));

test('a floating button is glass in the accent, and still works', async () => {
  const onPress = jest.fn();
  await render(<Button label="Add" floating onPress={onPress} />, { wrapper: ThemeProvider });
  expect(screen.getByTestId('glass')).toHaveProp('tintColor', accent);
  await userEvent.setup().press(screen.getByRole('button', { name: 'Add' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('only the primary button tints the glass', async () => {
  await render(<IconButton icon="xmark" label="Close" floating onPress={() => {}} />, { wrapper: ThemeProvider });
  expect(screen.getByTestId('glass')).not.toHaveProp('tintColor');
});

test('a button is no glass unless it floats, and not while it is disabled', async () => {
  const view = await render(<Button label="Add" onPress={() => {}} />, { wrapper: ThemeProvider });
  expect(screen.queryByTestId('glass')).toBeNull();
  await view.rerender(<Button label="Add" floating disabled onPress={() => {}} />);
  expect(screen.queryByTestId('glass')).toBeNull();
});

test('Reduce Transparency makes it a plain fill', async () => {
  reduce.mockResolvedValue(true);
  await render(<Button label="Add" floating testID="add" onPress={() => {}} />, { wrapper: ThemeProvider });
  await act(async () => {});
  expect(screen.queryByTestId('glass')).toBeNull();
  expect(screen.getByTestId('add').parent).toHaveStyle({ backgroundColor: accent });
});

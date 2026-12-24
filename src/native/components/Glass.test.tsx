import { act, render, screen, userEvent } from '@testing-library/react-native';
import { AccessibilityInfo, View } from 'react-native';

import { paletteFor, palettes, ThemeProvider } from '../theme';

import { Button } from './Button';
import { Glass } from './Glass';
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

test.each([false, true])('over a camera it keeps its own scheme, whatever the theme is (Reduce Transparency: %s)', async (on) => {
  reduce.mockResolvedValue(on);
  await render(<Glass scheme="light"><View testID="label" /></Glass>, { wrapper: ThemeProvider }); // The theme is dark.
  await act(async () => {});
  if (on) expect(screen.getByTestId('label').parent).toHaveStyle({ backgroundColor: palettes.light.surface });
  else expect(screen.getByTestId('glass')).toHaveProp('colorScheme', 'light');
});

test('Reduce Transparency makes it a plain fill', async () => {
  reduce.mockResolvedValue(true);
  await render(<Button label="Add" floating testID="add" onPress={() => {}} />, { wrapper: ThemeProvider });
  await act(async () => {});
  expect(screen.queryByTestId('glass')).toBeNull();
  expect(screen.getByTestId('add').parent).toHaveStyle({ backgroundColor: accent });
});

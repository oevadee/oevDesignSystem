import { fireEvent, render, screen } from '@testing-library/react-native';
import { Appearance } from 'react-native';

import { accentThemeIds } from '../../tokens';

import { AccentThemePicker } from './AccentThemePicker';
import { ThemeProvider } from './ThemeProvider';

const write = jest.fn();
const storage = { read: () => null, write };

jest.mock('expo-system-ui', () => ({ setBackgroundColorAsync: jest.fn(async () => {}) }));
jest.spyOn(Appearance, 'setColorScheme').mockImplementation(() => {});

test('offers every theme and saves the one picked', async () => {
  await render(
    <ThemeProvider storage={storage}>
      <AccentThemePicker />
    </ThemeProvider>,
  );
  expect(screen.getAllByRole('radio')).toHaveLength(accentThemeIds.length);
  expect(screen.getByRole('radio', { name: 'Ultraviolet' })).toBeChecked();

  await fireEvent.press(screen.getByRole('radio', { name: 'Hot Pink' }));
  expect(screen.getByRole('radio', { name: 'Hot Pink' })).toBeChecked();
  expect(screen.getByText('Hot Pink')).toBeTruthy();
  expect(write).toHaveBeenCalledWith({ accentTheme: 'hotPink' });
});

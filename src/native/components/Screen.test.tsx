import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { ThemeProvider } from '../theme';

import { Screen } from './Screen';

jest.mock('expo-system-ui', () => ({ setBackgroundColorAsync: async () => {} }));

test.each([false, true])('shows its content at once, also with no safe area provider around it (scroll: %s)', async (scroll) => {
  await render(<Screen scroll={scroll}><Text>Here</Text></Screen>, { wrapper: ThemeProvider });
  expect(screen.getByText('Here')).toBeOnTheScreen();
});

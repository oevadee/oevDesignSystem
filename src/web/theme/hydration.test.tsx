import { act } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';

import { paletteFor } from '../../tokens';
import { mockDevice } from '../testing';

import { createThemeStore, serverThemeState } from './store';
import { ThemeProvider, useTheme } from './ThemeProvider';

test('takes over a page from the server, then shows the saved theme', async () => {
  mockDevice('dark');
  localStorage.setItem('app.theme', JSON.stringify({ preference: 'light', accentTheme: 'cobalt' }));
  const seen: string[] = [];
  const Background = () => {
    const { background } = useTheme().colors;
    seen.push(background);
    return background;
  };
  const page = document.createElement('div');
  page.innerHTML = serverThemeState.colors.background;
  const onRecoverableError = jest.fn();
  await act(async () => {
    hydrateRoot(
      page,
      <ThemeProvider store={createThemeStore({ storageKey: 'app.theme' })}>
        <Background />
      </ThemeProvider>,
      { onRecoverableError },
    );
  });
  expect(onRecoverableError).not.toHaveBeenCalled();
  expect(seen[0]).toBe(serverThemeState.colors.background);
  expect(page.textContent).toBe(paletteFor('cobalt', 'light').background);
});

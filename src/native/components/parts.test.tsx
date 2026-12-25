import { render, screen, userEvent } from '@testing-library/react-native';

import { ThemeProvider } from '../theme';

import { Button, Card, EmptyState, FooterScreen, HeaderButton, Loading, Row, Rows, SearchField, Text } from '.';

let mockFontScale = 1;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: 390, height: 844, scale: 3, fontScale: mockFontScale }),
}));
jest.mock('expo-system-ui', () => ({ setBackgroundColorAsync: async () => {} }));

const inTheme = { wrapper: ThemeProvider };

test('a row says its title and details, and leaves out the empty ones', async () => {
  const [open, remove] = [jest.fn(), jest.fn()];
  await render(
    <Rows>
      <Row key="a" title="Oats" lines={['Breakfast · 60 g', null, '']} hint="Move or delete" isExpanded onPress={open} />
      {null}
      <Row key="b" title="Milk"><Button label="Remove" onPress={remove} /></Row>
    </Rows>,
    inTheme,
  );
  const oats = screen.getByRole('button', { name: 'Oats, Breakfast · 60 g', expanded: true });
  expect(oats.props.accessibilityHint).toBe('Move or delete');
  await userEvent.press(oats);
  expect(open).toHaveBeenCalledTimes(1);
  await userEvent.press(screen.getByRole('button', { name: 'Remove' }));
  expect(remove).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('button', { name: /Milk/ })).toBeNull();
});

test('buttons beside a row do not open it', async () => {
  const [open, wash] = [jest.fn(), jest.fn()];
  await render(<Row title="Bowl" onPress={open} actions={<Button label="Washed" onPress={wash} />} />, inTheme);
  await userEvent.press(screen.getByRole('button', { name: 'Washed' }));
  expect([open, wash].map((mock) => mock.mock.calls.length)).toEqual([0, 1]);
  await userEvent.press(screen.getByRole('button', { name: 'Bowl' }));
  expect(open).toHaveBeenCalledTimes(1);
});

test('no rows take no room', async () => {
  const view = await render(<Rows>{[]}</Rows>, inTheme);
  expect(view.toJSON()).toBeNull();
});

test('a card has a title row only when it needs one, and can open something', async () => {
  const onPress = jest.fn();
  const view = await render(<Card><Text>Just this</Text></Card>, inTheme);
  expect(screen.queryByRole('header')).toBeNull();
  await view.rerender(<Card title="Oats" onPress={onPress} accessibilityLabel="Open oats"><Text>60 g</Text></Card>);
  await userEvent.press(screen.getByRole('button', { name: 'Open oats' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('a header button has a dot for news', async () => {
  const onPress = jest.fn();
  const view = await render(<HeaderButton icon="heart" label="Activity" onPress={onPress} />, inTheme);
  expect(screen.queryByTestId('news')).toBeNull();
  await view.rerender(<HeaderButton icon="heart" label="Activity, 2 new" hasNews onPress={onPress} />);
  expect(screen.getByTestId('news')).toBeTruthy();
  await userEvent.press(screen.getByRole('button', { name: 'Activity, 2 new' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('searching, loading, and an empty part beside a main button', async () => {
  const onChangeText = jest.fn();
  await render(
    <>
      <SearchField label="Search foods" value="" onChangeText={onChangeText} />
      <Loading label="Loading your foods" />
      <EmptyState title="Did not load" action={{ label: 'Try again', variant: 'soft', onPress: () => {} }} />
    </>,
    inTheme,
  );
  await userEvent.type(screen.getByLabelText('Search foods'), 'o');
  expect(onChangeText).toHaveBeenCalledWith('o');
  expect(screen.getByPlaceholderText('Search foods')).toBeTruthy();
  expect(screen.getByLabelText('Loading your foods')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
});

test.each([
  [1.3, 'row', ['Save', 'Save and add another']],
  [1.4, 'column', ['Save and add another', 'Save']],
])('the footer at text size %d is a %s, with the main button nearest', async (scale, flexDirection, labels) => {
  mockFontScale = scale;
  await render(
    <FooterScreen
      error="Try again."
      actions={[{ label: 'Save', onPress: () => {} }, { label: 'Save and add another', primary: true, onPress: () => {} }]}
    >
      {null}
    </FooterScreen>,
    inTheme,
  );
  expect(screen.getAllByRole('button').map((button) => button.props.accessibilityLabel)).toEqual(labels);
  expect(screen.getByTestId('footer-actions')).toHaveStyle({ flexDirection: flexDirection as 'row' });
  expect(screen.getByText('Save').props.maxFontSizeMultiplier).toBe(1.5);
  expect(screen.getByRole('alert')).toHaveTextContent('Try again.');
});

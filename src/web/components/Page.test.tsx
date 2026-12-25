import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';

import { CancelButton, EmptyState, LinkProvider, Page, Row, Rows, SearchField, Sheet, TextArea, TopBar } from '.';

// jsdom has <dialog>, but cannot open one.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
let turnWide = () => {};
beforeEach(() => {
  window.matchMedia = ((query: string) => ({
    matches: false, media: query, addEventListener: (_: string, heard: () => void) => (turnWide = heard), removeEventListener: () => {},
  })) as never;
});

const PLACES = [
  { href: '/', label: 'Today' },
  { href: '/foods', label: 'Foods', also: ['/recipe'] },
  { href: '/friends', label: 'Friends', news: 'New activity' },
];
const bar = (path: string) => (
  <TopBar app="oevBody" places={PLACES} path={path} person={{ id: 'a', name: 'Ana', username: null }} profileHref="/settings" />
);
const current = () => screen.getAllByRole('link').filter((link) => link.hasAttribute('aria-current'))
  .map((link) => [link.textContent, link.getAttribute('aria-current')]);

test('the bar marks the place that is open', () => {
  const view = render(bar('/'));
  expect(current()).toEqual([['Today', 'page']]);
  view.rerender(bar('/foods/12'));
  expect(current()).toEqual([['Foods', 'true']]);
  view.rerender(bar('/recipe'));
  expect(current()).toEqual([['Foods', 'true']]);
  view.rerender(bar('/settings/delete-account'));
  expect(current()).toEqual([['A', 'page']]);
  expect(screen.getByRole('link', { name: 'Profile and settings' }).getAttribute('href')).toBe('/settings');
});

test('the menu opens, and closes on another page and on a wide screen', async () => {
  const view = render(bar('/'));
  const open = async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Menu, New activity' }));
    return screen.getByRole('dialog', { name: 'Menu' });
  };
  const menu = await open();
  expect(within(menu).getAllByRole('link')).toHaveLength(3);
  view.rerender(bar('/foods'));
  expect(menu.hasAttribute('open')).toBe(false);
  await open();
  act(() => turnWide());
  expect(menu.hasAttribute('open')).toBe(false);
});

test('links go through the router of the app', () => {
  const Link = (props: ComponentProps<'a'>) => <a data-router="yes" {...props} />;
  render(
    <LinkProvider link={Link}>
      <Page title="Oats" subtitle="100 g" back={{ href: '/foods', label: 'Foods' }}>
        <Rows label="Meals"><Row key="a" title="Breakfast" lines={['60 g', null]} href="/meal/1" /></Rows>
        <EmptyState title="Nothing" action={{ label: 'Add food', href: '/foods/new' }} />
      </Page>
    </LinkProvider>,
  );
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Oats');
  const links = screen.getAllByRole('link');
  expect(links.map((link) => [link.getAttribute('href'), link.dataset.router])).toEqual([
    ['/foods', 'yes'], ['/meal/1', 'yes'], ['/foods/new', 'yes'],
  ]);
  expect(within(screen.getByRole('list', { name: 'Meals' })).getAllByRole('listitem')).toHaveLength(1);
});

test('buttons beside a row are not in its link', () => {
  render(<Row title="Bowl" href="/bowl" actions={<button>Washed</button>} />);
  expect(screen.getByRole('link', { name: 'Bowl' }).contains(screen.getByRole('button', { name: 'Washed' }))).toBe(false);
});

test('a row can be a button, and no rows leave nothing', async () => {
  const onPress = jest.fn();
  const view = render(<Row title="Oats" isExpanded={false} onPress={onPress} />);
  await userEvent.click(screen.getByRole('button', { name: 'Oats', expanded: false }));
  expect(onPress).toHaveBeenCalledWith();
  view.rerender(<Rows>{[]}</Rows>);
  expect(view.container.innerHTML).toBe('');
});

test('a sheet closes at once, or asks when there are changes', async () => {
  const onClose = jest.fn();
  const view = render(<Sheet title="New food" onClose={onClose}>Form</Sheet>);
  expect(screen.getByRole('dialog', { name: 'New food' }).hasAttribute('open')).toBe(true);
  await userEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(onClose).toHaveBeenCalledTimes(1);

  view.rerender(<Sheet title="New food" isChanged onClose={onClose}>Form</Sheet>);
  await userEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(onClose).toHaveBeenCalledTimes(1);
  await userEvent.click(screen.getByRole('button', { name: 'Keep editing' }));
  expect(screen.queryByRole('dialog', { name: 'Discard your changes?' })).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Close' }));
  await userEvent.click(screen.getByRole('button', { name: 'Discard' }));
  expect(onClose).toHaveBeenCalledTimes(2);
});

test('Cancel of a page asks when there are changes', async () => {
  const onCancel = jest.fn();
  const view = render(<CancelButton isChanged={false} onCancel={onCancel} />);
  await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(onCancel).toHaveBeenCalledTimes(1);
  view.rerender(<CancelButton isChanged onCancel={onCancel} />);
  await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(onCancel).toHaveBeenCalledTimes(1);
  await userEvent.click(screen.getByRole('button', { name: 'Discard' }));
  expect(onCancel).toHaveBeenCalledTimes(2);
});

test('SearchField and TextArea hand over what is typed', async () => {
  const onChangeText = jest.fn();
  render(
    <>
      <SearchField label="Search foods" onChangeText={onChangeText} />
      <TextArea label="Note" error="Too long." onChangeText={onChangeText} />
    </>,
  );
  await userEvent.type(screen.getByRole('searchbox', { name: 'Search foods' }), 'o');
  await userEvent.type(screen.getByLabelText('Note'), 'n');
  expect(onChangeText.mock.calls).toEqual([['o'], ['n']]);
  expect(screen.getByRole('alert').textContent).toBe('Too long.');
});

'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import { personLines, type Person } from '../../tokens';

import { Avatar } from './Avatar';
import { IconButton } from './IconButton';
import { Lines } from './lines';
import { AppLink } from './LinkProvider';

export type Place = {
  href: string;
  /** One word, the same as the tab on the iPhone. */
  label: string;
  /** Where else this place counts as open, such as '/recipe' for Foods. */
  also?: readonly string[];
  /** A dot. What is new, for screen readers, such as 'New activity'. */
  news?: string | null;
};

export type TopBarProps = {
  /** The name of the app, such as 'oevFits'. */
  app: string;
  /** Its picture, an SVG that draws in `currentColor`. */
  logo?: ReactNode;
  /** The tabs of the iPhone, in the same order. Then what opens from the side there. */
  places: readonly Place[];
  /** The path of this page, such as '/foods/12'. */
  path: string;
  /** Who is signed in. Null while it loads. */
  person: Person | null | undefined;
  /** The page "Profile and settings". */
  profileHref: string;
};

const isInside = (path: string, href: string) => path === href || (href !== '/' && path.startsWith(`${href}/`));

/**
 * The bar at the top of every web app: its name, the places, and the person on the right. Up to 640px wide the places
 * are behind a menu button.
 */
export function TopBar({ app, logo, places, path, person, profileHref }: TopBarProps) {
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();

  useEffect(close, [path]); // Also for the browser's back button.
  useEffect(() => {
    // An open menu blocks the page, so it cannot stay when the screen turns wide. Same width as in web.css.
    const wide = window.matchMedia('(min-width: 641px)');
    wide.addEventListener('change', close);
    return () => wide.removeEventListener('change', close);
  }, []);

  const news = places.find((place) => place.news)?.news;
  const brand = (
    <span className="oev-brand">
      {logo ? <span className="oev-brand-logo">{logo}</span> : null}
      {app}
    </span>
  );
  const links = places.map(({ href, label, also = [], news: isNew }) => (
    <AppLink
      key={href}
      href={href}
      className="oev-place"
      // `true` is a page inside the place, such as one food in Foods.
      aria-current={path === href ? 'page' : [href, ...also].some((place) => isInside(path, place)) ? true : undefined}
      onClick={close}
    >
      {label}
      {isNew ? <span className="oev-dot" role="img" aria-label={isNew} /> : null}
    </AppLink>
  ));
  return (
    <>
      <header className="oev-bar">
        <div className="oev-bar-content">
          {brand}
          <nav className="oev-bar-places" aria-label="Main">
            {links}
          </nav>
          <div className="oev-bar-end">
            <AppLink
              href={profileHref}
              className="oev-bar-person"
              aria-label="Profile and settings"
              aria-current={isInside(path, profileHref) ? 'page' : undefined}
            >
              <Avatar name={person ? personLines(person).title : ''} url={person?.pictureUrl} seed={person?.id} size={32} />
            </AppLink>
            <span className="oev-bar-menu">
              <IconButton
                icon={<Lines name="menu" />}
                label={news ? `Menu, ${news}` : 'Menu'}
                aria-haspopup="dialog"
                onPress={() => menu.current?.showModal()}
              />
              {news ? <span className="oev-dot" /> : null}
            </span>
          </div>
        </div>
      </header>
      <dialog
        ref={menu}
        className="oev-menu"
        aria-label="Menu"
        onClick={(event) => {
          if (event.target === event.currentTarget) close(); // The backdrop: the content fills the rest.
        }}
      >
        <div className="oev-menu-content">
          <div className="oev-menu-head">
            {brand}
            <IconButton icon={<Lines name="close" />} label="Close menu" onPress={close} />
          </div>
          <nav className="oev-menu-places" aria-label="Main">
            {links}
          </nav>
        </div>
      </dialog>
    </>
  );
}

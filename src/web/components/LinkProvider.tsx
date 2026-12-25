'use client';

import {
  createContext, useContext, type AnchorHTMLAttributes, type ComponentType, type MouseEventHandler, type ReactNode,
} from 'react';

/** What every link of the library passes on. `next/link` fits, and so does a link of the app's own router. */
export type LinkProps = {
  href: string;
  className?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  children?: ReactNode;
} & Pick<AnchorHTMLAttributes<HTMLAnchorElement>, 'aria-label' | 'aria-current'>;

const LinkContext = createContext<ComponentType<LinkProps> | null>(null);

/**
 * Says how this app opens a page without loading everything again. Put it once around the app: `<LinkProvider link={Link}>`.
 * Without it, links are plain ones.
 */
export function LinkProvider({ link, children }: { link: ComponentType<LinkProps>; children: ReactNode }) {
  return <LinkContext value={link}>{children}</LinkContext>;
}

/** A link of the app, for the parts of this library. */
export function AppLink(props: LinkProps) {
  const Link = useContext(LinkContext);
  // eslint-disable-next-line react-hooks/static-components -- The app gives one link, and never another.
  return Link ? <Link {...props} /> : <a {...props} />;
}

import type { ReactNode } from 'react';

import { classes } from './classes';
import { Lines } from './lines';
import { AppLink } from './LinkProvider';

export type PageProps = {
  title: string;
  /** Before the title, for a page about one thing, such as an `Avatar` of 64. */
  picture?: ReactNode;
  /** One muted line below the title. */
  subtitle?: ReactNode;
  /** Where this page was opened from, such as `{ href: '/foods', label: 'Foods' }`. */
  back?: { href: string; label: string };
  /** On the right of the title, such as a `Button`. On a phone they wrap below it. */
  actions?: ReactNode;
  /** `form` is 400px, for a page that is one form. `wide` is 1200px, for a table. */
  width?: 'form' | 'wide';
  className?: string;
  children?: ReactNode;
};

/** One page below the `TopBar`: a centred column with the title, its actions, and the cards below each other. */
export function Page({ title, picture, subtitle, back, actions, width, className, children }: PageProps) {
  return (
    <div className={classes('oev-page', width && `oev-page-${width}`, className)}>
      {back ? (
        <AppLink href={back.href} className="oev-back">
          <Lines name="back" size={18} />
          {back.label}
        </AppLink>
      ) : null}
      <div className="oev-page-head">
        {picture}
        <div className="oev-page-title">
          <h1 className="oev-title">{title}</h1>
          {subtitle ? <p className="oev-muted">{subtitle}</p> : null}
        </div>
        {actions ? <div className="oev-page-actions">{actions}</div> : null}
      </div>
      {children}
    </div>
  );
}

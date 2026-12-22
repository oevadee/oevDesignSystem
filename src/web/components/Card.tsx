import type { ComponentProps, ReactNode } from 'react';

import { classes } from './classes';

export type CardProps = {
  title?: string;
  /** Beside the title, on a square in the theme colour, as on the iPhone's settings cards. */
  icon?: ReactNode;
  /** At the end of the title row, such as a small `Button`. */
  action?: ReactNode;
} & Omit<ComponentProps<'section'>, 'title'>;

/** A group of things on the surface colour, with an optional title row. */
export function Card({ title, icon, action, className, children, ...rest }: CardProps) {
  return (
    <section {...rest} className={classes('oev-card', className)}>
      {title || icon || action ? (
        <div className="oev-card-head">
          {icon ? (
            <span className="oev-card-icon" aria-hidden="true">
              {icon}
            </span>
          ) : null}
          {title ? <h2 className="oev-heading">{title}</h2> : null}
          {action ? <div className="oev-card-action">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

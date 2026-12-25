import { Children, isValidElement, type ReactNode } from 'react';

import { AppLink } from './LinkProvider';

/** The rows of a card, with a hairline between them. Give each a `key`. */
export function Rows({ children, label }: { children: ReactNode; label?: string }) {
  const rows = Children.toArray(children);
  if (rows.length === 0) return null; // Or the card has a gap for nothing.
  return (
    <ul className="oev-rows" aria-label={label}>
      {rows.map((row, index) => (
        <li key={isValidElement(row) ? row.key : index}>{row}</li>
      ))}
    </ul>
  );
}

export type RowProps = {
  title: string;
  /** Muted, below the title, each on its own line. Join the details of one line with ` · `. Empty ones are left out. */
  lines?: readonly (string | false | null | undefined)[];
  /** Before the words, such as an `Avatar` of 44. */
  picture?: ReactNode;
  /** Opens a page about it. */
  href?: string;
  /** Opens it on this page. */
  onPress?: () => void;
  /** What screen readers say, when that is not the title and the lines. */
  label?: string;
  /** For a row that shows more below it when pressed: whether it does now. */
  isExpanded?: boolean;
  /** After the words, such as a value. Also buttons, for a row that opens nothing. */
  children?: ReactNode;
  /** Buttons beside a row that opens something. They are not part of what opens it. */
  actions?: ReactNode;
};

/** One thing in a list: its name, the details, and what can be done with it. */
export function Row({ title, lines = [], picture, href, onPress, label, isExpanded, children, actions }: RowProps) {
  const content = (
    <>
      {picture}
      <span className="oev-row-words">
        <span className="oev-row-title">{title}</span>
        {lines.filter((line) => !!line).map((line, index) => (
          <span key={index} className="oev-note">{line}</span>
        ))}
      </span>
      {children}
    </>
  );
  if (!href && !onPress) return <div className="oev-row">{content}{actions}</div>;
  const main = href ? (
    <AppLink href={href} className="oev-row" aria-label={label}>{content}</AppLink>
  ) : (
    <button type="button" className="oev-row" aria-label={label} aria-expanded={isExpanded} onClick={() => onPress?.()}>
      {content}
    </button>
  );
  return actions ? <div className="oev-row-beside">{main}{actions}</div> : main;
}

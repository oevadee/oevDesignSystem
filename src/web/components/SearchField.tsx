import { Lines } from './lines';
import { TextField, type TextFieldProps } from './TextField';

export type SearchFieldProps = {
  /** What it searches, such as 'Search foods'. */
  label: string;
  /** Leave out to show the label. */
  placeholder?: string;
} & Omit<TextFieldProps, 'label' | 'note' | 'error' | 'type'>;

/** The round box that searches the list below it. */
export function SearchField({ label, placeholder = label, className, style, ...props }: SearchFieldProps) {
  return (
    <div className={className ? `oev-search ${className}` : 'oev-search'} style={style}>
      <Lines name="search" size={18} />
      <TextField {...props} type="search" enterKeyHint="search" aria-label={label} placeholder={placeholder} />
    </div>
  );
}

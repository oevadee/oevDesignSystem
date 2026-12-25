import { StyleSheet } from 'react-native';

import { radius, spacing } from '../theme';

import { TextField } from './TextField';
import type { ThemedInputProps } from './ThemedInput';

export type SearchFieldProps = {
  /** What it searches, such as 'Search foods'. */
  label: string;
  /** Leave out to show the label. */
  placeholder?: string;
} & Omit<ThemedInputProps, 'placeholder' | 'accessibilityLabel'>;

/** The round box that searches the list below it. */
export function SearchField({ label, placeholder = label, style, ...props }: SearchFieldProps) {
  return (
    <TextField
      returnKeyType="search"
      clearButtonMode="while-editing"
      {...props}
      accessibilityLabel={label}
      placeholder={placeholder}
      style={[styles.round, style]}
    />
  );
}

const styles = StyleSheet.create({ round: { borderRadius: radius.full, paddingHorizontal: spacing.md + 2 } });

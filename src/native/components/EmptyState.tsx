import { StyleSheet, View } from 'react-native';

import { spacing } from '../theme';

import { Button, type ButtonVariant } from './Button';
import { Text } from './Text';

export type EmptyStateProps = {
  title: string;
  body?: string;
  /** `variant` is `primary` unless the screen has another main button. */
  action?: { label: string; onPress: () => void; variant?: ButtonVariant };
};

export function EmptyState({ title, body, action }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Text variant="heading" style={styles.centered}>
        {title}
      </Text>
      {body ? (
        <Text color="textMuted" style={styles.centered}>
          {body}
        </Text>
      ) : null}
      {action ? <Button {...action} style={styles.action} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
  },
  centered: { textAlign: 'center' },
  action: { marginTop: spacing.md },
});

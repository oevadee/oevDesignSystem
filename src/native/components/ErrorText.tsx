import { useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';

import { Text } from './Text';

/** What went wrong, read out as it appears. Nothing when nothing did. */
export function ErrorText({ children }: { children?: string | null }) {
  useAnnounce(children);
  if (!children) return null;
  return (
    <Text variant="caption" color="danger" accessibilityRole="alert">
      {children}
    </Text>
  );
}

/** Has VoiceOver say it when it appears. On iOS the role `alert` alone does not. */
export function useAnnounce(words: string | null | undefined): void {
  useEffect(() => {
    // In a queue, as a form can have several.
    if (words) AccessibilityInfo.announceForAccessibilityWithOptions(words, { queue: true });
  }, [words]);
}

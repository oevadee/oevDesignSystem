import { usePreventRemove, useRouter, type Stack } from 'expo-router';
import { useEffect, useRef, useState, type ComponentProps } from 'react';

import { Button } from '../components/Button';
import { confirmDiscard } from '../components/confirmDiscard';

type Options = Extract<ComponentProps<typeof Stack.Screen>['options'], object>;

/**
 * The `options` of every modal: `<Stack.Screen name="food-new" options={modal('New food')} />`. Its way out is at the
 * top left, "Cancel" for a form and "Close" for something to look at.
 */
export function useModalOptions(): (title: string, leave?: 'Cancel' | 'Close') => Options {
  const router = useRouter();
  return (title, leave = 'Cancel') => ({
    presentation: 'modal',
    title,
    headerLeft: () => <Button label={leave} variant="quiet" onPress={() => router.back()} />,
  });
}

/**
 * Asks before a form with changes is closed, by its button or by swiping it down. Returns `leave`, which closes it
 * without asking: `leave(() => router.back())` once the changes are saved. Call it where the save and the delete button
 * can both reach `leave`, or deleting asks about changes to something that is gone.
 */
export function useConfirmDiscard(isChanged: boolean): (close: () => void) => void {
  const [isLeaving, setLeaving] = useState(false);
  const isOpen = useRef(true);
  useEffect(() => {
    isOpen.current = true;
    return () => void (isOpen.current = false);
  }, []);
  const allow = usePreventRemove(isChanged && !isLeaving, ({ repeat }) =>
    confirmDiscard(
      'Discard your changes?',
      'What you typed here is not saved yet.',
      () => {
        // Saving may have closed the form behind the question. Going back would then close the screen below.
        if (!isOpen.current) return;
        setLeaving(true);
        repeat();
      },
      'Keep editing',
    ),
  );
  return (close) => {
    setLeaving(true);
    allow();
    close();
  };
}

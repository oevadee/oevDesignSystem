import { Alert } from 'react-native';

export type DeleteAccountQuestion = {
  /** Such as 'oevFits'. */
  app: string;
  /** What goes and what stays, in the words of the app. */
  message: string;
  /** The other apps of this login, from `my_other_apps`. Null when there was no answer: the server then keeps the login if another app uses it. */
  others: readonly string[] | null;
};

/** Asks before an account goes, and with more than one app also how much of it. */
export function confirmDeleteAccount({ app, message, others }: DeleteAccountQuestion): Promise<'cancel' | 'this-app' | 'everywhere'> {
  return new Promise((resolve) => {
    const cancel = { text: 'Cancel', style: 'cancel', onPress: () => resolve('cancel') } as const;
    if (!others?.length) {
      Alert.alert('Delete your account?', message, [
        cancel,
        { text: 'Delete account', style: 'destructive', onPress: () => resolve('this-app') },
      ]);
      return;
    }
    const names = others.join(' and ');
    Alert.alert('Delete your account?', `${message}\n\nYou use this login for ${names} too. Keep it there, or delete everything?`, [
      { text: `Delete only ${app}`, style: 'destructive', onPress: () => resolve('this-app') },
      { text: `Delete ${names} too`, style: 'destructive', onPress: () => resolve('everywhere') },
      cancel,
    ]);
  });
}

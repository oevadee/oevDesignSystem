import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { checkName, checkUsername, cleanUsername, profileProblem, type SaveProfileResult } from '../../tokens';
import { spacing } from '../theme';

import { Button } from './Button';
import { ErrorText } from './ErrorText';
import { TextField } from './TextField';

export type ProfileFormProps = {
  /** What is saved now. */
  name?: string | null;
  username?: string | null;
  /** Gets both without spaces around them, and the username in lowercase. */
  onSave: (profile: { name: string; username: string }) => Promise<SaveProfileResult>;
  submitLabel?: string;
};

type Errors = { name?: string | null; username?: string | null; form?: string | null };

/** Name and username, the same in every app. In the card "Profile" of Settings, and for somebody new. */
export function ProfileForm({ name, username, onSave, submitLabel = 'Save' }: ProfileFormProps) {
  // Only what was typed, so that a profile that loads later still shows.
  const [typed, setTyped] = useState<{ name?: string; username?: string }>({});
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const shown = { name: typed.name ?? name ?? '', username: typed.username ?? username ?? '' };

  const edit = (change: typeof typed) => {
    setTyped({ ...typed, ...change });
    setState('idle');
  };
  const submit = async () => {
    const found: Errors = { name: checkName(shown.name), username: checkUsername(shown.username) };
    setErrors(found);
    if (found.name || found.username) return;
    setState('saving');
    const result = await onSave({ name: shown.name.trim(), username: cleanUsername(shown.username) }).catch(
      () => 'unavailable' as const,
    );
    if (result === 'ok') return setState('saved');
    const { field, message } = profileProblem(result);
    setErrors({ [field]: message });
    setState('idle');
  };

  const editable = state !== 'saving';
  return (
    <View style={styles.form}>
      <TextField
        label="Name"
        autoCapitalize="words"
        textContentType="name"
        editable={editable}
        value={shown.name}
        onChangeText={(next) => edit({ name: next })}
        error={errors.name}
      />
      <TextField
        label="Username"
        textContentType="username"
        editable={editable}
        value={shown.username}
        onChangeText={(next) => edit({ username: next })}
        note="Friends find you by it."
        error={errors.username}
      />
      <ErrorText>{errors.form}</ErrorText>
      <Button label={state === 'saved' ? 'Saved' : submitLabel} loading={state === 'saving'} onPress={() => void submit()} />
    </View>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.md } });

import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView, ScrollView, StyleSheet, View, type ScrollViewInstance, type TextInputInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  checkEmail, checkPassword, MIN_PASSWORD, ONE_ACCOUNT, signInNotices, signInProblem,
  type ForgotResult, type SignInResult, type SignUpResult,
} from '../../tokens';
import { spacing, useTheme } from '../theme';

import { Button } from './Button';
import { ErrorText, useAnnounce } from './ErrorText';
import { StepHeader } from './StepHeader';
import { Text } from './Text';
import { TextField } from './TextField';

export type SignInProps = {
  /** The name of the app, such as 'oevFits'. */
  app: string;
  /** What an account brings here, in a sentence or two. */
  about?: string;
  /** Known already, such as when the sign-in has expired. */
  email?: string;
  onSignIn: (email: string, password: string) => Promise<SignInResult>;
  onSignUp: (email: string, password: string) => Promise<SignUpResult>;
  /** Sends the link for a new password. */
  onForgot: (email: string) => Promise<ForgotResult>;
  /** Signed in. Leave out when the app shows something else by itself then. */
  onDone?: () => void;
  /** For a screen that opened over the app. Without it, this is the first screen: "Welcome to …". */
  onCancel?: () => void;
  /** For a first screen of an app that also works without an account: "Not now". */
  onSkip?: () => void;
};

type Errors = { email?: string | null; password?: string | null; form?: string | null };

/** The sign-in screen of every app: sign in, a new account, and a forgotten password. It fills a screen without a header. */
export function SignIn({ app, about, email: known = '', onSignIn, onSignUp, onForgot, onDone, onCancel, onSkip }: SignInProps) {
  const { colors } = useTheme();
  const [email, setEmail] = useState(known);
  const [password, setPassword] = useState('');
  const [isVisible, setVisible] = useState(false);
  const [isTyping, setTyping] = useState(false);
  const [isSending, setSending] = useState(false);
  const [isNew, setNew] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<string | null>(null);
  useAnnounce(notice);
  // State updates too late to stop a second tap in the same frame.
  const running = useRef(false);
  const emailInput = useRef<TextInputInstance>(null);
  const passwordInput = useRef<TextInputInstance>(null);
  const scroll = useRef<ScrollViewInstance>(null);

  /** The error itself is never logged: it could hold what was typed. */
  async function send<Result extends SignUpResult | ForgotResult>(work: () => Promise<Result>): Promise<Result | 'unavailable' | null> {
    if (running.current) return null;
    running.current = true;
    setSending(true);
    setErrors({});
    setNotice(null);
    const result = await work().catch(() => 'unavailable' as const);
    running.current = false;
    setSending(false);
    return result;
  }

  const submit = async () => {
    const found: Errors = { email: checkEmail(email), password: checkPassword(password, isNew) };
    if (found.email || found.password) {
      setErrors(found);
      return (found.email ? emailInput : passwordInput).current?.focus();
    }
    const result = await send<SignUpResult>(() => (isNew ? onSignUp : onSignIn)(email.trim(), password));
    if (result === null) return;
    if (result === 'ok') {
      setPassword('');
      return onDone?.();
    }
    if (result === 'confirm') {
      setNew(false);
      setPassword('');
      return setNotice(signInNotices.confirm);
    }
    setErrors({ form: signInProblem(result) });
  };

  const forgot = async () => {
    const wrong = checkEmail(email);
    if (wrong) {
      setNotice(null);
      setErrors({ email: 'Type your email first, then tap Forgot password.' });
      return emailInput.current?.focus();
    }
    const result = await send(() => onForgot(email.trim()));
    if (result === null) return;
    if (result !== 'sent') return setErrors({ form: signInProblem(result) });
    setPassword('');
    setNotice(signInNotices.sent);
  };

  const box = { onFocus: () => setTyping(true), onBlur: () => setTyping(false), editable: !isSending };
  return (
    // Covers the whole screen, as it compares its own place with that of the keyboard.
    <KeyboardAvoidingView behavior="padding" style={[styles.fill, { backgroundColor: colors.background }]}>
      <StepHeader
        title={isNew ? 'Create an account' : onCancel ? 'Sign in' : `Welcome to ${app}`}
        left={onCancel ? <Button label="Cancel" variant="quiet" onPress={onCancel} disabled={isSending} /> : undefined}
      />
      <ScrollView
        ref={scroll}
        // With large text, the problem could be below the keyboard.
        onContentSizeChange={() => errors.form && scroll.current?.scrollToEnd({ animated: true })}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        contentContainerStyle={styles.content}
      >
        <View style={styles.words}>
          {about ? <Text color="textMuted">{about}</Text> : null}
          <Text variant="caption" color="textMuted">{ONE_ACCOUNT}</Text>
        </View>
        <TextField
          {...box}
          ref={emailInput}
          label="Email"
          autoFocus={!known}
          textContentType="username"
          keyboardType="email-address"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordInput.current?.focus()}
          value={email}
          onChangeText={setEmail}
          error={errors.email}
        />
        <View>
          <TextField
            {...box}
            ref={passwordInput}
            label="Password"
            autoFocus={!!known}
            textContentType={isNew ? 'newPassword' : 'password'}
            secureTextEntry={!isVisible}
            returnKeyType="go"
            submitBehavior="submit"
            onSubmitEditing={() => void submit()}
            value={password}
            onChangeText={setPassword}
            note={isNew ? `At least ${MIN_PASSWORD} characters.` : null}
            error={errors.password}
          />
          <Button
            label={isVisible ? 'Hide password' : 'Show password'}
            variant="quiet"
            onPress={() => setVisible(!isVisible)}
            style={styles.show}
          />
        </View>
        <ErrorText>{errors.form}</ErrorText>
        {notice ? <Text>{notice}</Text> : null}
        <View>
          {isNew ? null : (
            <Button label="Forgot password?" variant="quiet" onPress={() => void forgot()} disabled={isSending} />
          )}
          <Button
            label={isNew ? 'I have an account' : 'Create an account'}
            variant="quiet"
            onPress={() => {
              setNew(!isNew);
              setErrors({});
              setNotice(null);
            }}
            disabled={isSending}
          />
        </View>
      </ScrollView>
      {/* Above the keyboard there is no home bar to stay away from. */}
      <SafeAreaView edges={isTyping ? [] : ['bottom']} style={styles.footer}>
        <Button large label={isNew ? 'Create account' : 'Sign in'} onPress={() => void submit()} loading={isSending} />
        {onSkip ? <Button label="Not now" variant="quiet" onPress={onSkip} disabled={isSending} /> : null}
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.lg },
  words: { gap: spacing.xs },
  show: { alignSelf: 'flex-start', paddingHorizontal: 0 },
  footer: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, gap: spacing.xs },
});

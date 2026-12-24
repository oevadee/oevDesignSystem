'use client';

import { useRef, useState, type FormEvent, type ReactNode } from 'react';

import {
  checkEmail, checkPassword, MIN_PASSWORD, ONE_ACCOUNT, signInNotices, signInProblem,
  type ForgotResult, type SignInResult, type SignUpResult,
} from '../../tokens';

import { Button } from './Button';
import { Card } from './Card';
import { TextField } from './TextField';

export type SignInProps = {
  /** The name of the app, such as 'oevFits'. */
  app: string;
  /** The picture of the app, above its name. */
  logo?: ReactNode;
  /** What an account brings here, in a sentence or two. */
  about?: string;
  /** Known already, such as when the sign-in has expired. */
  email?: string;
  /** Something that went wrong before, such as an old link in an email. */
  problem?: string | null;
  onSignIn: (email: string, password: string) => Promise<SignInResult>;
  onSignUp: (email: string, password: string) => Promise<SignUpResult>;
  /** Sends the link for a new password. */
  onForgot: (email: string) => Promise<ForgotResult>;
  /** Signed in. Leave out when the app shows something else by itself then. */
  onDone?: () => void;
};

type Errors = { email?: string | null; password?: string | null; form?: string | null };

/** The sign-in page of every app: sign in, a new account, and a forgotten password. */
export function SignIn({
  app, logo, about, email: known = '', problem = null, onSignIn, onSignUp, onForgot, onDone,
}: SignInProps) {
  const [email, setEmail] = useState(known);
  const [password, setPassword] = useState('');
  const [isSending, setSending] = useState(false);
  const [isNew, setNew] = useState(false);
  const [errors, setErrors] = useState<Errors>({ form: problem });
  const [notice, setNotice] = useState<string | null>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  const passwordInput = useRef<HTMLInputElement>(null);

  /** The error itself is never logged: it could hold what was typed. */
  async function send<Result extends SignUpResult | ForgotResult>(work: () => Promise<Result>): Promise<Result | 'unavailable'> {
    setSending(true);
    setErrors({});
    setNotice(null);
    const result = await work().catch(() => 'unavailable' as const);
    setSending(false);
    return result;
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSending) return;
    const found: Errors = { email: checkEmail(email), password: checkPassword(password, isNew) };
    if (found.email || found.password) {
      setErrors(found);
      return (found.email ? emailInput : passwordInput).current?.focus();
    }
    const result = await send<SignUpResult>(() => (isNew ? onSignUp : onSignIn)(email.trim(), password));
    if (result === 'ok') return onDone?.();
    if (result === 'confirm') {
      setNew(false);
      setPassword('');
      return setNotice(signInNotices.confirm);
    }
    setErrors({ form: signInProblem(result) });
  };

  const forgot = async () => {
    if (checkEmail(email)) {
      setNotice(null);
      setErrors({ email: 'Type your email first, then choose Forgot password.' });
      return emailInput.current?.focus();
    }
    const result = await send(() => onForgot(email.trim()));
    if (result !== 'sent') return setErrors({ form: signInProblem(result) });
    setPassword('');
    setNotice(signInNotices.sent);
  };

  return (
    <div className="oev-sign-in">
      <div className="oev-sign-in-words">
        {logo}
        <h1 className="oev-title">{isNew ? 'Create an account' : `Welcome to ${app}`}</h1>
        {about ? <p className="oev-muted">{about}</p> : null}
      </div>
      <Card>
        <form className="oev-form" onSubmit={(event) => void submit(event)} noValidate>
          <TextField
            ref={emailInput}
            label="Email"
            type="email"
            autoComplete="username"
            readOnly={isSending}
            value={email}
            onChangeText={setEmail}
            error={errors.email}
          />
          <TextField
            ref={passwordInput}
            label="Password"
            type="password"
            autoComplete={isNew ? 'new-password' : 'current-password'}
            readOnly={isSending}
            value={password}
            onChangeText={setPassword}
            note={isNew ? `At least ${MIN_PASSWORD} characters.` : null}
            error={errors.password}
          />
          {errors.form ? <p role="alert" className="oev-error">{errors.form}</p> : null}
          {notice ? <p role="status">{notice}</p> : null}
          <Button type="submit" large label={isNew ? 'Create account' : 'Sign in'} loading={isSending} />
          {isNew ? null : (
            <Button label="Forgot password?" variant="quiet" disabled={isSending} onPress={() => void forgot()} />
          )}
          <Button
            label={isNew ? 'I have an account' : 'Create an account'}
            variant="quiet"
            disabled={isSending}
            onPress={() => {
              setNew(!isNew);
              setErrors({});
              setNotice(null);
            }}
          />
        </form>
      </Card>
      <p className="oev-note oev-sign-in-note">{ONE_ACCOUNT}</p>
    </div>
  );
}

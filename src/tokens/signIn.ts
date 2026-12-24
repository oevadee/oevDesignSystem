/** Why it did not work. `problem` is for a reason that only one app has, in words for the screen. */
export type SignInProblem =
  | 'wrong-password'
  /** The link in the email was not opened yet. */
  | 'unconfirmed'
  | 'exists'
  | 'weak-password'
  | 'bad-email'
  /** No new accounts right now. */
  | 'closed'
  /** Too many tries. */
  | 'busy'
  | 'offline'
  | 'unavailable'
  | { problem: string };

export type SignInResult = 'ok' | SignInProblem;
/** `confirm`: the account exists, and waits for the link in the email. */
export type SignUpResult = 'ok' | 'confirm' | SignInProblem;
export type ForgotResult = 'sent' | SignInProblem;

/** The same as in the settings of the login itself. */
export const MIN_PASSWORD = 8;

const BAD_EMAIL = 'That email address does not look right.';

const PROBLEMS: Record<Extract<SignInProblem, string>, string> = {
  'wrong-password': 'The email or password is not right.',
  unconfirmed: 'Open the link in the email we sent you first.',
  exists: 'There is an account with this email already, maybe from another oev app. Sign in with it instead.',
  'weak-password': 'Choose a password that is harder to guess.',
  'bad-email': BAD_EMAIL,
  closed: 'There are no new accounts right now.',
  busy: 'Too many tries. Wait a few minutes and try again.',
  offline: 'No connection. Check the internet and try again.',
  unavailable: 'There is no answer right now. Try again later.',
};

export const signInProblem = (answer: SignInProblem): string =>
  typeof answer === 'string' ? PROBLEMS[answer] : answer.problem;

/** The same words for every email, so that nobody learns who has an account. */
export const signInNotices = {
  confirm: 'Almost there. Open the link in the email we sent you, then sign in here.',
  sent: 'If there is an account with this email, a link is on its way. Choose a new password there, then sign in here.',
};

export const ONE_ACCOUNT = 'One account for oevFits, oevBody and oevPets.';

/** What is wrong, or null. Only catches typing mistakes: the server decides. */
export const checkEmail = (email: string): string | null => (/^\S+@\S+\.\S+$/.test(email.trim()) ? null : BAD_EMAIL);

/** What is wrong, or null. An old password may be shorter than the rule of today. */
export function checkPassword(password: string, isNew: boolean): string | null {
  if (!password) return 'Enter your password.';
  return isNew && password.length < MIN_PASSWORD ? `Use at least ${MIN_PASSWORD} characters.` : null;
}

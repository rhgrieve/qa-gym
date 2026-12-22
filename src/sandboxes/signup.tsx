import { useState, type FormEvent } from 'react';
import type { AppProps } from './apps';

export const SIGNUP_ERRORS = {
  email: 'Enter a valid email address.',
  password: 'Password must be 8 to 64 characters and include a number.',
  age: 'Age must be a whole number from 13 to 120.',
  terms: 'You must accept the terms.',
};
type Key = keyof typeof SIGNUP_ERRORS;

export function SignupApp({ bugs, opts, onBug }: AppProps) {
  const [v, setV] = useState({ email: '', password: '', age: '', terms: false });
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [welcome, setWelcome] = useState<string | null>(null);

  /** True when a value the spec rejects gets through because a seeded bug is on. */
  const leak = (id: string, condition: boolean) => {
    if (bugs.has(id) && condition) {
      onBug(id);
      return true;
    }
    return false;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const email = v.email.trim();
    const errs: Partial<Record<Key, string>> = {};

    const emailOk = /^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$/.test(email);
    if (!emailOk && !leak('email-at', /^[^@\s]+@[^@\s.]+$/.test(email))) errs.email = SIGNUP_ERRORS.email;

    const hasDigit = /\d/.test(v.password);
    const pwOk = v.password.length >= 8 && v.password.length <= 64 && hasDigit;
    if (!pwOk && !leak('pw-min', v.password.length === 7 && hasDigit)) errs.password = SIGNUP_ERRORS.password;

    const age = /^\d+$/.test(v.age.trim()) ? Number(v.age) : NaN;
    const ageOk = age >= 13 && age <= 120;
    if (!ageOk && !leak('age-lower', age === 12)) errs.age = SIGNUP_ERRORS.age;

    if (!v.terms && !leak('terms-skip', true)) errs.terms = SIGNUP_ERRORS.terms;

    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (leak('no-success', true)) return;
    setWelcome(leak('welcome-wrong', true) ? 'Welcome, undefined!' : `Welcome, ${email}!`);
  };

  if (welcome) {
    return (
      <main className="app">
        <p role="status" className="success">
          {welcome}
        </p>
      </main>
    );
  }

  const alt = opts.layout === 'alt';
  const id = (k: string) => (alt ? `signup-${k}` : k);
  const text = (k: 'email' | 'password' | 'age', label: string, type: string) => (
    <div className={alt ? 'row' : 'field'} key={k}>
      <label htmlFor={id(k)}>{label}</label>
      <input
        id={id(k)}
        className={alt ? 'control' : 'input'}
        type={type}
        value={v[k]}
        autoComplete="off"
        aria-invalid={errors[k] ? true : undefined}
        onChange={(e) => setV({ ...v, [k]: e.target.value })}
      />
      {errors[k] && (
        <p role="alert" className="error">
          {errors[k]}
        </p>
      )}
    </div>
  );
  const fields = [text('email', 'Email', 'text'), text('password', 'Password', 'password'), text('age', 'Age', 'text')];
  const terms = (
    <div className={alt ? 'row tick' : 'field check'}>
      <input id={id('terms')} type="checkbox" checked={v.terms} onChange={(e) => setV({ ...v, terms: e.target.checked })} />
      <label htmlFor={id('terms')}>I accept the terms</label>
      {errors.terms && (
        <p role="alert" className="error">
          {errors.terms}
        </p>
      )}
    </div>
  );

  // The "alt" layout is the same form after a redesign: different nesting, ids and class names,
  // same labels, roles and behaviour. Tests tied to structure break on it; tests tied to what the
  // user sees do not.
  return alt ? (
    <main className="app">
      <header className="banner">
        <h1>Join us</h1>
        <p>It takes less than a minute.</p>
      </header>
      <form noValidate onSubmit={submit}>
        <fieldset>
          <legend>Your details</legend>
          {fields}
        </fieldset>
        {terms}
        <div className="actions">
          <button className="cta" type="submit">
            Create account
          </button>
        </div>
      </form>
    </main>
  ) : (
    <main className="app">
      <form noValidate onSubmit={submit}>
        <h1>Create your account</h1>
        {fields}
        {terms}
        <button className="btn-primary" type="submit">
          Create account
        </button>
      </form>
    </main>
  );
}

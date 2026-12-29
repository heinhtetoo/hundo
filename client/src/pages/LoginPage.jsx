import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation } from 'react-router-dom';
import { z } from 'zod';
import {
  Aside,
  DemoNote,
  TextButton,
  WideButton,
} from '../components/auth/AuthParts.jsx';
import { PasswordField, TextField } from '../components/auth/TextField.jsx';
import { Note } from '../components/ui/Note.jsx';
import { RingPage } from '../components/ui/RingPage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useResend } from '../hooks/useResend.js';
import { describeAuthError } from '../lib/authApi.js';
import { emailField, isValid } from '../lib/authSchemas.js';
import { hasDraftFor } from '../lib/entryDraft.js';
import { recallEmail, rememberEmail } from '../lib/rememberedEmail.js';

const schema = z.object({
  email: emailField,
  password: z.string().min(1, 'Enter your password.'),
});

function Unverified({ email }) {
  const { resendVerification } = useAuth();
  const [demoToken, setDemoToken] = useState(null);
  const { resend, isSending } = useResend(
    resendVerification,
    'A new link is on its way.',
  );

  return (
    <div role="alert">
      <Note>
        <b className="font-semibold text-content">
          Your email isn’t verified yet.
        </b>{' '}
        Open the link we sent you, or{' '}
        <TextButton
          disabled={isSending}
          onClick={async () => setDemoToken(await resend(email))}
        >
          get a new one
        </TextButton>
        .
      </Note>
      <DemoNote token={demoToken} />
    </div>
  );
}

function SessionEnded({ from }) {
  return (
    <div role="status" className="mb-6">
      <Note>
        <b className="font-semibold text-content">Your session has ended.</b>{' '}
        {hasDraftFor(from.pathname)
          ? 'Sign in, and what you were writing will be waiting.'
          : 'Sign in to carry on where you were.'}
      </Note>
    </div>
  );
}

export function LoginPage() {
  const { login, hasSessionEnded } = useAuth();
  const { state } = useLocation();
  const [unverifiedEmail, setUnverifiedEmail] = useState(null);
  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: recallEmail(), password: '' },
  });
  const [email, password] = watch(['email', 'password']);
  const hasEmail = isValid(emailField, email);

  useEffect(() => {
    if (hasEmail) rememberEmail(email);
  }, [email, hasEmail]);

  // Signing in changes who you are, and GuestOnly takes it from there.
  async function onSubmit(values) {
    setUnverifiedEmail(null);
    try {
      await login(values.email, values.password);
      rememberEmail(null);
    } catch (error) {
      if (error.code === 'EMAIL_NOT_VERIFIED') setUnverifiedEmail(values.email);
      else setError('root', { message: describeAuthError(error) });
    }
  }

  return (
    <RingPage
      title="Welcome back."
      tab="Sign in"
      lead="Your pile is where you left it."
      level={(hasEmail ? 0.5 : 0) + (password ? 0.5 : 0)}
    >
      {hasSessionEnded && state?.from && <SessionEnded from={state.from} />}
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          error={errors.password?.message}
          aside={
            <Link
              to="/forgot-password"
              className="link -mt-[18px] block pb-[7px] pt-[18px] leading-snug"
            >
              Forgot password?
            </Link>
          }
          {...register('password')}
        />
        {errors.root && <Note isError>{errors.root.message}</Note>}
        {unverifiedEmail && <Unverified email={unverifiedEmail} />}
        <WideButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </WideButton>
      </form>
      <Aside>
        New here?{' '}
        <Link to="/register" state={state} className="link">
          Create account
        </Link>
      </Aside>
    </RingPage>
  );
}

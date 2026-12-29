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
import { emailField, isValid, newPasswordField } from '../lib/authSchemas.js';
import { recallEmail, rememberEmail } from '../lib/rememberedEmail.js';

const schema = z.object({ email: emailField, password: newPasswordField });

function CheckInbox({ email, token }) {
  const { resendVerification } = useAuth();
  const [demoToken, setDemoToken] = useState(token);
  const { resend, isSending } = useResend(
    resendVerification,
    'A new link is on its way.',
  );

  async function handleResend() {
    const newToken = await resend(email);
    if (newToken) setDemoToken(newToken);
  }

  return (
    <>
      <Note>
        Nothing there? Look in your spam folder, or{' '}
        <TextButton disabled={isSending} onClick={handleResend}>
          send it again
        </TextButton>
        .
      </Note>
      <DemoNote token={demoToken} />
    </>
  );
}

export function RegisterPage() {
  const { register: createAccount } = useAuth();
  const { state } = useLocation();
  const [sent, setSent] = useState(null);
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
  const hasPassword = isValid(newPasswordField, password);

  useEffect(() => {
    if (hasEmail) rememberEmail(email);
  }, [email, hasEmail]);

  async function onSubmit(values) {
    try {
      const token = await createAccount(values.email, values.password);
      setSent({ email: values.email, token });
    } catch (error) {
      const field = error.code === 'EMAIL_TAKEN' ? 'email' : 'root';
      setError(field, { type: error.code, message: describeAuthError(error) });
    }
  }

  if (sent) {
    return (
      <RingPage
        title="Check your inbox"
        level={0.5}
        lead={
          <>
            We sent a link to{' '}
            <b className="break-words font-semibold text-content">
              {sent.email}
            </b>
            . Open it to verify your account.
          </>
        }
      >
        <CheckInbox {...sent} />
      </RingPage>
    );
  }

  const signInLink = (
    <Link to="/login" state={state} className="link whitespace-nowrap">
      Sign in
    </Link>
  );
  return (
    <RingPage
      title="Create account"
      lead="An email and a password, and you can start your pile."
      level={(hasEmail ? 0.25 : 0) + (hasPassword ? 0.25 : 0)}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={
            errors.email && (
              <>
                {errors.email.message}{' '}
                {errors.email.type === 'EMAIL_TAKEN' && signInLink}
              </>
            )
          }
          {...register('email')}
        />
        <PasswordField
          label="Password"
          autoComplete="new-password"
          hint="At least 8 characters"
          error={errors.password?.message}
          {...register('password')}
        />
        {errors.root && <Note isError>{errors.root.message}</Note>}
        <WideButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </WideButton>
      </form>
      <Aside>Already have an account? {signInLink}</Aside>
    </RingPage>
  );
}

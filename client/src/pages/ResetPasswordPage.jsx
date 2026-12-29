import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { Aside, WideButton } from '../components/auth/AuthParts.jsx';
import { PasswordField } from '../components/auth/TextField.jsx';
import { Note } from '../components/ui/Note.jsx';
import { RingPage } from '../components/ui/RingPage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { describeAuthError } from '../lib/authApi.js';
import { newPasswordField } from '../lib/authSchemas.js';

const schema = z
  .object({ password: newPasswordField, again: z.string() })
  .refine(({ password, again }) => password === again, {
    path: ['again'],
    message: 'These two aren’t the same.',
  });

function NewPasswordForm({ token, onDone, onExpired }) {
  const { resetPassword } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { password: '', again: '' },
  });

  async function onSubmit({ password }) {
    try {
      await resetPassword(token, password);
      onDone();
    } catch (error) {
      if (error.code === 'INVALID_TOKEN') onExpired();
      else setError('root', { message: describeAuthError(error) });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <PasswordField
        label="New password"
        autoComplete="new-password"
        hint="At least 8 characters"
        error={errors.password?.message}
        {...register('password')}
      />
      <PasswordField
        label="Type it again"
        autoComplete="new-password"
        error={errors.again?.message}
        {...register('again')}
      />
      {errors.root && <Note isError>{errors.root.message}</Note>}
      <WideButton type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Setting password…' : 'Set password'}
      </WideButton>
    </form>
  );
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const [step, setStep] = useState('form');

  if (step === 'done') {
    return (
      <RingPage
        title="Your new password is set."
        lead="Sign in with it here. Other devices are signed out within 15 minutes."
        level={1}
      >
        <WideButton as={Link} to="/login">
          Sign in
        </WideButton>
      </RingPage>
    );
  }
  if (!token || step === 'expired') {
    return (
      <RingPage
        title={
          token
            ? 'This link doesn’t work any more'
            : 'Part of the link is missing'
        }
        lead={
          token
            ? 'It has expired, or it was used already.'
            : 'Open it again from the email, or copy the whole address. You can also ask for a new link.'
        }
        isBroken
      >
        <WideButton as={Link} to="/forgot-password">
          Get a new link
        </WideButton>
      </RingPage>
    );
  }
  return (
    <RingPage
      title="Set a new password"
      lead="You’ll use it to sign in from now on."
      level={0.5}
    >
      <NewPasswordForm
        token={token}
        onDone={() => setStep('done')}
        onExpired={() => setStep('expired')}
      />
      <Aside>
        Remembered the old one?{' '}
        <Link to="/login" className="link">
          Sign in
        </Link>
      </Aside>
    </RingPage>
  );
}

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { describeAuthError } from '../../lib/authApi.js';
import { emailField, isValid } from '../../lib/authSchemas.js';
import { recallEmail, rememberEmail } from '../../lib/rememberedEmail.js';
import { Note } from '../ui/Note.jsx';
import { WideButton } from './AuthParts.jsx';
import { TextField } from './TextField.jsx';

const schema = z.object({ email: emailField });

// One address and a button that sends something to it.
export function EmailForm({ button, onSend, onValidChange }) {
  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: recallEmail() },
  });
  const email = watch('email');
  const hasEmail = isValid(emailField, email);

  useEffect(() => {
    if (hasEmail) rememberEmail(email);
    onValidChange?.(hasEmail);
  }, [email, hasEmail, onValidChange]);

  async function onSubmit(values) {
    try {
      await onSend(values.email);
    } catch (error) {
      setError('root', { message: describeAuthError(error) });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      {errors.root && <Note isError>{errors.root.message}</Note>}
      <WideButton type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : button}
      </WideButton>
    </form>
  );
}

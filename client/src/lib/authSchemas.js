import { z } from 'zod';

export const emailField = z
  .string()
  .email('That doesn’t look like an email address.');

export const newPasswordField = z.string().min(8, 'Use at least 8 characters.');

export function isValid(field, value) {
  return field.safeParse(value).success;
}

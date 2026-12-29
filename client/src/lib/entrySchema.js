import { z } from 'zod';
import { STATUSES } from './status.js';

export const NOTES_LIMIT = 2000;
export const NOT_A_NUMBER = 'Enter the hours as a number, like 12.5.';
const MOST_HOURS = 999_999;

function emptyToNull(value) {
  return value === '' || value == null ? null : Number(value);
}

export const entrySchema = z.object({
  status: z.enum(STATUSES),
  rating: z.preprocess(
    emptyToNull,
    z.number().int().min(1).max(10).nullable(),
  ),
  hoursPlayed: z.preprocess(
    emptyToNull,
    z
      .number({ invalid_type_error: NOT_A_NUMBER })
      .min(0, 'Hours can’t be below 0.')
      .max(MOST_HOURS, 'That’s more hours than Hundo can keep.')
      .refine((hours) => Number.isInteger(hours * 2), {
        message: 'Use whole or half hours, like 12 or 12.5.',
      })
      .nullable(),
  ),
  notes: z.string().superRefine((notes, context) => {
    const extra = notes.length - NOTES_LIMIT;
    if (extra <= 0) return;
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Notes can be up to 2,000 characters. Take out ${extra.toLocaleString(
        'en',
      )} to save.`,
    });
  }),
});

export function toFormValues(entry) {
  return {
    status: entry?.status ?? 'backlog',
    rating: entry?.rating ?? '',
    hoursPlayed:
      entry?.hours_played == null ? '' : String(Number(entry.hours_played)),
    notes: entry?.notes ?? '',
  };
}

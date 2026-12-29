import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { entrySchema, toFormValues } from '../lib/entrySchema.js';

export function useEntryForm(entry) {
  const form = useForm({
    resolver: zodResolver(entrySchema),
    defaultValues: toFormValues(entry),
  });
  const { reset, formState } = form;
  const isDirtyRef = useRef(false);
  isDirtyRef.current = formState.isDirty;

  // Take in a newer entry, but never over changes that aren't saved yet.
  useEffect(() => {
    if (entry && !isDirtyRef.current) reset(toFormValues(entry));
  }, [entry, reset]);

  return form;
}

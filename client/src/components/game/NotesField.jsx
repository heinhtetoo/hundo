import { useLayoutEffect, useRef } from 'react';
import { NOTES_LIMIT } from '../../lib/entrySchema.js';
import { FieldError } from './FieldError.jsx';

const TALLEST = 380;

function useGrowing(value) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const field = ref.current;
    if (!field) return;
    field.style.height = 'auto';
    field.style.height = `${Math.min(field.scrollHeight, TALLEST)}px`;
  }, [value]);
  return ref;
}

export function NotesField({ field, value, error, ruled }) {
  const growingRef = useGrowing(value);
  const { ref, ...input } = field;
  const isOver = value.length > NOTES_LIMIT;

  return (
    <div>
      <div className="mb-2 flex items-baseline gap-2.5">
        <label htmlFor="entry-notes" className="font-semibold">
          Notes
        </label>
        <span className={isOver ? 'text-danger' : 'text-content-muted'}>
          {value.length.toLocaleString('en')} of{' '}
          {NOTES_LIMIT.toLocaleString('en')}
        </span>
      </div>
      <textarea
        {...input}
        ref={(element) => {
          ref(element);
          growingRef.current = element;
        }}
        id="entry-notes"
        placeholder="What do you want to remember?"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'entry-notes-error' : undefined}
        className={`block w-full resize-none overflow-y-auto text-content ${
          ruled
            ? 'ruled min-h-[152px] rounded-sm bg-transparent font-serif'
            : 'min-h-[112px] rounded-[9px] border-[1.5px] border-control bg-surface-card px-3 py-2.5 leading-normal'
        }`}
      />
      <FieldError id="entry-notes-error">{error?.message}</FieldError>
    </div>
  );
}

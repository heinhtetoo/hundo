import { forwardRef, useId, useState } from 'react';

export const TextField = forwardRef(function TextField(
  { label, error, hint, aside, inside, className = '', ...props },
  ref,
) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;
  return (
    <div className="relative mb-5">
      <label
        htmlFor={id}
        className="mb-[7px] block text-[15px] font-semibold leading-snug"
      >
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={note ? noteId : undefined}
          className={`h-[50px] w-full rounded-[9px] border-[1.5px] bg-surface-card px-[15px] text-[16.5px] transition-colors ${
            error ? 'border-danger' : 'border-control'
          } ${className}`}
          {...props}
        />
        {inside}
      </div>
      {/* After the field, so the Tab key goes from one field to the next. */}
      {aside && (
        <div className="absolute right-0 top-0 text-[15px]">{aside}</div>
      )}
      {note && (
        <p
          id={noteId}
          className={`mt-[7px] text-[15px] leading-snug ${
            error ? 'text-danger' : 'text-content-muted'
          }`}
        >
          {note}
        </p>
      )}
    </div>
  );
});

export const PasswordField = forwardRef(function PasswordField(props, ref) {
  const [isShown, setIsShown] = useState(false);
  return (
    <TextField
      ref={ref}
      type={isShown ? 'text' : 'password'}
      className="pr-[72px]"
      inside={
        <button
          type="button"
          aria-label={isShown ? 'Hide password' : 'Show password'}
          onClick={() => setIsShown(!isShown)}
          className="link absolute inset-y-0 right-0 px-[15px] text-[15px]"
        >
          {isShown ? 'Hide' : 'Show'}
        </button>
      }
      {...props}
    />
  );
});

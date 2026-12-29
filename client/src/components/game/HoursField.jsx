import { comparePlaytime } from '../../lib/gameFacts.js';
import { FieldError } from './FieldError.jsx';

export function HoursField({ field, value, average, error, large }) {
  const comparison = comparePlaytime(Number(value), average);
  const describedBy = [error && 'entry-hours-error', comparison && 'entry-hours-average']
    .filter(Boolean)
    .join(' ');

  return (
    <div>
      <label
        htmlFor="entry-hours"
        className="mb-2 block font-semibold"
      >
        Hours played
      </label>
      <div className="relative">
        <input
          {...field}
          id="entry-hours"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.5"
          placeholder="–"
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={`plain-number block w-full text-content ${
            large
              ? 'border-0 border-b-[1.5px] border-control bg-transparent p-0 pb-2 font-serif text-[54px] leading-none'
              : 'h-11 rounded-[9px] border-[1.5px] border-control bg-surface-card pl-3 pr-9'
          }`}
        />
        {large ? (
          <span
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 whitespace-pre font-serif text-[54px] leading-none"
          >
            <span className="invisible">{value || '–'}</span>
            <span className="text-2xl"> h</span>
          </span>
        ) : (
          <span
            aria-hidden
            className="pointer-events-none absolute right-3 top-2.5 text-content-muted"
          >
            h
          </span>
        )}
      </div>
      <FieldError id="entry-hours-error">{error?.message}</FieldError>
      {comparison && (
        <p id="entry-hours-average" className="mt-1.5 text-sm text-content-subtle">
          {comparison}
        </p>
      )}
    </div>
  );
}

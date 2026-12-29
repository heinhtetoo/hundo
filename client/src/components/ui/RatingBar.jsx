import { useState } from 'react';

const SEGMENTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function Dot({ filled }) {
  return (
    <span
      className={`h-[21px] w-[21px] rounded-full border-[3.5px] transition-colors ${
        filled ? 'border-content bg-content' : 'border-control'
      }`}
    />
  );
}

export function RatingDots({ value }) {
  return (
    <div
      role="img"
      aria-label={`Rated ${value} out of 10`}
      className="flex justify-between py-1"
    >
      {SEGMENTS.map((segment) => (
        <Dot key={segment} filled={segment <= value} />
      ))}
    </div>
  );
}

function Heading({ label, current, large }) {
  if (large) {
    return (
      <>
        <span className="font-semibold">{label}</span>
        <span className="mt-2 block font-serif text-[54px] leading-none">
          {current ? <span>{current}</span> : <span>–</span>}
          <span className="text-2xl">/10</span>
        </span>
      </>
    );
  }
  return (
    <>
      <span className="font-semibold">{label}</span>
      <span className="ml-2.5 text-content-muted">
        {current ? (
          <>
            <span>{current}</span>
            <span>/10</span>
          </>
        ) : (
          'Not rated'
        )}
      </span>
    </>
  );
}

export default function RatingBar({
  value,
  onChange,
  label,
  large = false,
  className = '',
}) {
  const [hovered, setHovered] = useState(null);
  const current = Number(value) || 0;
  const active = hovered ?? current;

  return (
    <div role="group" aria-label={label} className={`relative ${className}`}>
      <Heading label={label} current={current} large={large} />
      <div
        className="mt-1 flex max-w-[352px]"
        onMouseLeave={() => setHovered(null)}
      >
        {SEGMENTS.map((segment) => (
          <button
            key={segment}
            type="button"
            aria-label={`Rate ${segment} out of 10`}
            aria-pressed={segment === current}
            onMouseEnter={() => setHovered(segment)}
            onClick={() => onChange(segment)}
            className="flex h-11 flex-1 items-center justify-center rounded-md"
          >
            <Dot filled={segment <= active} />
          </button>
        ))}
      </div>
      {current > 0 && (
        <button
          type="button"
          aria-label="Clear rating"
          onClick={() => onChange('')}
          className="link absolute -top-2.5 right-0 h-11 px-1"
        >
          Clear
        </button>
      )}
    </div>
  );
}

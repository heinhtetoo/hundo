// A part of the page that couldn't load, without hiding the rest.
export function NotLoaded({ what, onRetry, isRetrying, className = '' }) {
  return (
    <p
      role="alert"
      className={`flex flex-wrap items-center gap-x-3 rounded-[9px] border-[1.5px] border-edge px-4 py-1.5 text-content-muted ${className}`}
    >
      {what}
      <button
        type="button"
        onClick={onRetry}
        disabled={isRetrying}
        className="link h-11"
      >
        {isRetrying ? 'Trying again…' : 'Try again'}
      </button>
    </p>
  );
}

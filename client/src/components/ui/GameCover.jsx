export function GameCover({ entry, className = '' }) {
  if (entry.cover_image_url) {
    return (
      <img
        src={entry.cover_image_url}
        alt=""
        className={`block w-full object-cover ${className}`}
      />
    );
  }
  return (
    <span
      className={`flex w-full items-center justify-center bg-surface-card ${className}`}
    >
      <svg aria-hidden viewBox="0 0 100 100" className="h-[62%]">
        <circle
          cx="50"
          cy="50"
          r="27"
          fill="none"
          stroke="rgb(var(--line))"
          strokeWidth="15"
        />
      </svg>
    </span>
  );
}

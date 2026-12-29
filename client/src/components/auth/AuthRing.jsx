// The pile, and above it the full stop from the logo.
const PILE = [
  { y: 51, x: 34, width: 40 },
  { y: 59.5, x: 27, width: 50 },
  { y: 68, x: 33, width: 46 },
  { y: 76.5, x: 20, width: 58 },
  { y: 85, x: 24, width: 56 },
  { y: 93.5, x: 12, width: 74 },
];
const DASHES = { strokeDasharray: '11.5 7.93', strokeDashoffset: 5.75 };

function Picture() {
  return (
    <svg viewBox="0 0 100 100" className="block">
      <rect width="100" height="100" fill="rgb(var(--card))" />
      <circle cx="55" cy="33" r="11.5" fill="rgb(var(--accent))" />
      {PILE.map((game, index) => (
        <rect
          key={game.y}
          {...game}
          height="7.6"
          rx="1.5"
          fill={index % 2 ? 'rgb(var(--raised))' : 'rgb(var(--line))'}
        />
      ))}
    </svg>
  );
}

// Decoration: the ring fills from below as you get further, from 0 to 1.
export function AuthRing({ level, isBroken, className = '' }) {
  const hidden = isBroken ? 100 : (1 - level) * 100;
  return (
    <div aria-hidden className={`relative ${className}`}>
      <div className="overflow-hidden rounded-full">
        <div
          data-level={isBroken ? 'broken' : level}
          style={{ clipPath: `inset(${hidden}% 0 0)` }}
          className="duration-500 ease-out motion-safe:transition-[clip-path]"
        >
          <Picture />
        </div>
      </div>
      <svg viewBox="0 0 100 100" fill="none" className="absolute inset-0">
        <circle
          cx="50"
          cy="50"
          r="49.475"
          stroke="rgb(var(--line))"
          strokeWidth="1.05"
          {...(isBroken ? DASHES : {})}
        />
      </svg>
    </div>
  );
}

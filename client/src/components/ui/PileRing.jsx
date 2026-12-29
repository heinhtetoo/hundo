const LIGHT = 'rgb(var(--line))';
const DARK = 'rgb(var(--raised))';

const PILE = [
  { y: 51, x: 34, width: 40 },
  { y: 59.5, x: 27, width: 50 },
  { y: 68, x: 33, width: 46 },
  { y: 76.5, x: 20, width: 58 },
  { y: 85, x: 24, width: 56 },
  { y: 93.5, x: 12, width: 74 },
];
const FALLEN = [
  { x: 17, y: 66, width: 46, turn: -24, fill: LIGHT },
  { x: 40, y: 57, width: 42, turn: 38, fill: DARK },
  { x: 12, y: 76.5, width: 50, turn: 9, fill: LIGHT },
  { x: 46, y: 77, width: 40, turn: -13, fill: DARK },
  { x: 16, y: 86.5, width: 68, turn: 0, fill: LIGHT },
  { x: 12, y: 95, width: 76, turn: 0, fill: DARK },
];
const MISSING = 2;
const HEIGHT = 7.6;
const DASHES = { strokeDasharray: '11.5 7.93', strokeDashoffset: 5.75 };

function Game({ turn, ...place }) {
  const middle = `${place.x + place.width / 2} ${place.y + HEIGHT / 2}`;
  return (
    <rect
      height={HEIGHT}
      rx="1.5"
      transform={turn ? `rotate(${turn} ${middle})` : undefined}
      {...place}
    />
  );
}

function Stop({ x, y, r }) {
  return <circle cx={x} cy={y} r={r} fill="rgb(var(--accent))" />;
}

function Pile() {
  return PILE.map((game, index) => (
    <Game key={game.y} {...game} fill={index % 2 ? DARK : LIGHT} />
  ));
}

const PICTURES = {
  pile: () => (
    <>
      <Stop x="55" y="33" r="11.5" />
      <Pile />
    </>
  ),
  missing: () => (
    <>
      <Pile />
      <Game {...PILE[MISSING]} fill="rgb(var(--card))" />
      <rect
        x={PILE[MISSING].x + 0.5}
        y={PILE[MISSING].y + 0.5}
        width={PILE[MISSING].width - 1}
        height={HEIGHT - 1}
        rx="1.2"
        fill="none"
        stroke="rgb(var(--control))"
        strokeWidth="0.9"
        strokeDasharray="2.6 2.2"
      />
    </>
  ),
  fallen: () => (
    <>
      {FALLEN.map((game) => (
        <Game key={game.y} {...game} />
      ))}
      <Stop x="81" y="64.5" r="8.5" />
    </>
  ),
};

// Decoration: a ring that shows its picture from below, up to a level from 0
// to 1. A broken ring is empty.
export function PileRing({
  picture = 'pile',
  level = 1,
  isBroken,
  className = '',
}) {
  const Picture = PICTURES[picture];
  const hidden = isBroken ? 100 : (1 - level) * 100;
  return (
    <div aria-hidden className={`relative ${className}`}>
      <div className="overflow-hidden rounded-full">
        <div
          data-level={isBroken ? 'broken' : level}
          data-picture={picture}
          style={{ clipPath: `inset(${hidden}% 0 0)` }}
          className="duration-500 ease-out motion-safe:transition-[clip-path]"
        >
          <svg viewBox="0 0 100 100" className="block">
            <rect width="100" height="100" fill="rgb(var(--card))" />
            <Picture />
          </svg>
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

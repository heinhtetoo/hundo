import { STATUS_LABEL } from '../../lib/status.js';

// One ring that fills up: dashed, empty, half full, full, or put aside.
// Below 20 px the lines are heavier and the dashes fewer, so they stay clear.
const REGULAR = { line: 2.2, radius: 9.3, dash: '1.6 4.243', level: 8.5, cut: 3.8 };
const SMALL = { line: 2.9, radius: 8.95, dash: '1.1 5.929', level: 7.8, cut: 3.3 };

const COLOR = {
  wishlist: 'text-status-wishlist',
  backlog: 'text-status-backlog',
  playing: 'text-status-playing',
  completed: 'text-status-completed',
  dropped: 'text-status-dropped',
};

function Shape({ status, drawing }) {
  const { line, radius, dash, level, cut } = drawing;
  if (status === 'completed') {
    return <circle cx="12" cy="12" r="10" fill="currentColor" stroke="none" />;
  }
  const isDashed = status === 'wishlist';
  return (
    <>
      <circle
        cx="12"
        cy="12"
        r={radius}
        strokeWidth={line}
        strokeLinecap="round"
        strokeDasharray={isDashed ? dash : undefined}
        strokeDashoffset={isDashed ? parseFloat(dash) / 2 : undefined}
      />
      {status === 'playing' && (
        <path
          d={`M${12 - level} 12h${level * 2}a${level} ${level} 0 0 1-${level * 2} 0z`}
          fill="currentColor"
          stroke="none"
        />
      )}
      {status === 'dropped' && (
        <path
          d={`M${12 - cut} ${12 + cut}L${12 + cut} ${12 - cut}`}
          strokeWidth={line}
          strokeLinecap="round"
        />
      )}
    </>
  );
}

export function StatusMark({ status, size = 14, labelled = false }) {
  const label = labelled
    ? { role: 'img', 'aria-label': STATUS_LABEL[status] }
    : { 'aria-hidden': true };
  return (
    <svg
      {...label}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      className={`shrink-0 ${COLOR[status]}`}
    >
      <Shape status={status} drawing={size < 20 ? SMALL : REGULAR} />
    </svg>
  );
}

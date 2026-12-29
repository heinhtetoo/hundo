import { STATUS_LABEL } from '../../lib/status.js';

const SHAPE = {
  wishlist: <circle cx="8" cy="8" r="6" strokeDasharray="3.1 3.18" />,
  backlog: <circle cx="8" cy="8" r="6" />,
  playing: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 2a6 6 0 0 0 0 12z" fill="currentColor" stroke="none" />
    </>
  ),
  completed: (
    <circle cx="8" cy="8" r="7.2" fill="currentColor" stroke="none" />
  ),
  dropped: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M3.8 12.2l8.4-8.4" />
    </>
  ),
};

const COLOR = {
  wishlist: 'text-status-wishlist',
  backlog: 'text-status-backlog',
  playing: 'text-status-playing',
  completed: 'text-status-completed',
  dropped: 'text-status-dropped',
};

export function StatusMark({ status, size = 14, labelled = false }) {
  const label = labelled
    ? { role: 'img', 'aria-label': STATUS_LABEL[status] }
    : { 'aria-hidden': true };
  return (
    <svg
      {...label}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      className={`shrink-0 ${COLOR[status]}`}
    >
      {SHAPE[status]}
    </svg>
  );
}

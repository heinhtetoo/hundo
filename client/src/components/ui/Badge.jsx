const STATUS_STYLES = {
  backlog:
    'bg-[rgb(var(--backlog)_/_0.14)] text-[rgb(var(--muted))] ' +
    'border-[rgb(var(--backlog)_/_0.35)]',
  playing:
    'bg-[rgb(var(--playing)_/_0.14)] text-[rgb(var(--playing))] ' +
    'border-[rgb(var(--playing)_/_0.35)]',
  completed:
    'bg-[rgb(var(--completed)_/_0.14)] text-status-completed ' +
    'border-[rgb(var(--completed)_/_0.35)]',
  dropped:
    'bg-[rgb(var(--dropped)_/_0.14)] text-[rgb(var(--dropped))] ' +
    'border-[rgb(var(--dropped)_/_0.35)]',
  wishlist:
    'bg-[rgb(var(--wishlist)_/_0.14)] text-[rgb(var(--wishlist))] ' +
    'border-[rgb(var(--wishlist)_/_0.35)]',
};

function metacriticStyle(score) {
  if (score >= 75) {
    return (
      'bg-[rgb(var(--completed)_/_0.14)] text-status-completed ' +
      'border-[rgb(var(--completed)_/_0.3)]'
    );
  }
  if (score >= 50) {
    return (
      'bg-[rgb(var(--accent)_/_0.14)] text-[rgb(var(--accent))] ' +
      'border-[rgb(var(--accent)_/_0.3)]'
    );
  }
  return (
    'bg-[rgb(var(--dropped)_/_0.14)] text-[rgb(var(--dropped))] ' +
    'border-[rgb(var(--dropped)_/_0.3)]'
  );
}

const TAG = 'bg-white/5 text-content-muted border-white/10';
const COMPLETION =
  'bg-[rgb(var(--completed)_/_0.12)] text-status-completed border-[rgb(var(--completed)_/_0.32)]';

export default function Badge({
  variant = 'tag',
  status,
  score,
  className = '',
  children,
  ...props
}) {
  let tone = TAG;
  if (variant === 'status') tone = STATUS_STYLES[status] ?? STATUS_STYLES.backlog;
  else if (variant === 'metacritic') tone = metacriticStyle(score);
  else if (variant === 'completion') tone = COMPLETION;

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border',
        'px-3 py-1 text-xs font-medium whitespace-nowrap',
        tone,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </span>
  );
}

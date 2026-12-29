import { STATUS_LABEL } from '../../lib/status.js';
import { StatusMark } from '../ui/StatusMark.jsx';

const ORDER = ['backlog', 'playing', 'completed', 'wishlist', 'dropped'];

export function StatusPicker({ value, onChange, inRow }) {
  return (
    <div
      role="group"
      aria-label="Status"
      className={
        inRow ? 'grid grid-cols-2 gap-2 md:flex' : 'grid grid-cols-2 gap-2'
      }
    >
      {ORDER.map((status) => {
        const selected = status === value;
        return (
          <button
            key={status}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(status)}
            className={[
              'flex h-11 items-center gap-2 rounded-[9px] border-[1.5px] px-3',
              'text-[15px] font-medium transition-colors',
              selected
                ? 'border-brand bg-surface-input text-content'
                : 'border-control text-content-muted hover:text-content',
            ].join(' ')}
          >
            <StatusMark status={status} size={15} />
            {STATUS_LABEL[status]}
          </button>
        );
      })}
    </div>
  );
}

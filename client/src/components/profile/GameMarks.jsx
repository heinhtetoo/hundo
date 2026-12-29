import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { describeProgress } from '../../lib/gameFacts.js';
import { STATUS_LABEL } from '../../lib/status.js';
import { StatusMark } from '../ui/StatusMark.jsx';

const ORDER = ['completed', 'playing', 'backlog', 'wishlist', 'dropped'];
const HALF_NOTE = 130;
const BIG_COLLECTION = 120;

// Smaller marks keep a big collection to about a screen.
const REGULAR = {
  size: 30,
  mark: '[&>svg]:size-[21px] md:[&>svg]:size-[30px]',
  link: 'h-11 w-[30px] md:w-[39px]',
  list: '-ml-[4.5px]',
  gap: 'gap-1.5 md:gap-[9px]',
  row: 'items-center',
};
const SMALL = {
  size: 18,
  mark: '[&>svg]:size-3.5 md:[&>svg]:size-[18px]',
  link: 'size-6 md:size-[26px]',
  list: '-ml-1 py-[9px]',
  gap: 'gap-1 py-[15px] md:gap-2 md:py-[13px]',
  row: 'items-start',
};

function heading(total) {
  if (total === 1) return 'One game, one mark';
  if (total === 2) return 'Both of them, one mark each';
  return `All ${total.toLocaleString('en-GB')}, one mark each`;
}

const NEXT_MARK = {
  ArrowRight: (index) => index + 1,
  ArrowLeft: (index) => index - 1,
  Home: () => 0,
  End: (index, last) => last,
};

// Each mark is a link with its game's name. The Tab key stops once per row and
// the arrow keys do the rest, so a big collection isn't hundreds of stops.
function LinkedMarks({ status, games, look, onPoint }) {
  const listRef = useRef(null);
  const [current, setCurrent] = useState(0);
  const last = games.length - 1;
  const tabStop = Math.min(current, last);

  function handleKeyDown(event, index) {
    const next = NEXT_MARK[event.key]?.(index, last);
    if (next === undefined || next < 0 || next > last) return;
    event.preventDefault();
    listRef.current.querySelectorAll('a')[next].focus();
  }

  return (
    <ul
      ref={listRef}
      aria-label={`${STATUS_LABEL[status]} games. The arrow keys move between them.`}
      className={`pointer-events-none relative z-10 flex flex-wrap ${look.list}`}
    >
      {games.map((game, index) => (
        <li key={game.id} className="pointer-events-auto">
          <Link
            to={`/games/${game.rawg_id}`}
            aria-label={[game.title, describeProgress(game)]
              .filter(Boolean)
              .join(', ')}
            tabIndex={index === tabStop ? 0 : -1}
            onKeyDown={(event) => handleKeyDown(event, index)}
            onFocus={(event) => {
              setCurrent(index);
              onPoint(game, event.currentTarget);
            }}
            onBlur={() => onPoint(null)}
            onMouseEnter={(event) => onPoint(game, event.currentTarget)}
            onMouseLeave={() => onPoint(null)}
            className={`flex items-center justify-center rounded-lg !-outline-offset-2 ${look.link} ${look.mark}`}
          >
            <StatusMark status={status} size={look.size} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function PlainMarks({ status, games, look }) {
  return (
    <span aria-hidden className={`flex flex-wrap ${look.gap}`}>
      {games.map((game) => (
        <span key={game.id} className={look.mark}>
          <StatusMark status={status} size={look.size} />
        </span>
      ))}
    </span>
  );
}

function Note({ game, left, top }) {
  const progress = describeProgress(game);
  return (
    <div
      aria-hidden
      style={{ left, top, maxWidth: HALF_NOTE * 2 }}
      className="pointer-events-none absolute z-20 w-max -translate-x-1/2 rounded-[9px] border border-control bg-surface-input px-3.5 py-2"
    >
      <p className="font-serif text-[17px] leading-tight">{game.title}</p>
      {progress && (
        <p className="mt-0.5 text-sm text-content-muted">{progress}</p>
      )}
    </div>
  );
}

// The whole collection, one status mark per game. Rows lead to the backlog.
export function GameMarks({ entries }) {
  const canPoint = useMediaQuery('(hover: hover) and (pointer: fine)');
  const boxRef = useRef(null);
  const [note, setNote] = useState(null);

  function handlePoint(game, element) {
    if (!game) {
      setNote(null);
      return;
    }
    const mark = element.getBoundingClientRect();
    const box = boxRef.current.getBoundingClientRect();
    const center = mark.left + mark.width / 2 - box.left;
    const rightmost = Math.max(HALF_NOTE, box.width - HALF_NOTE);
    setNote({
      game,
      left: Math.min(Math.max(center, HALF_NOTE), rightmost),
      top: mark.bottom - box.top + 2,
    });
  }

  useEffect(() => {
    if (!note) return undefined;
    const hideOnEscape = (event) => event.key === 'Escape' && setNote(null);
    document.addEventListener('keydown', hideOnEscape);
    return () => document.removeEventListener('keydown', hideOnEscape);
  }, [note]);

  const rows = ORDER.map((status) => ({
    status,
    games: entries.filter((entry) => entry.status === status),
  })).filter(({ games }) => games.length > 0);
  const Marks = canPoint ? LinkedMarks : PlainMarks;
  const look = entries.length > BIG_COLLECTION ? SMALL : REGULAR;

  if (rows.length === 0) return null;

  return (
    <section ref={boxRef} className="relative min-w-0">
      <h2 className="mb-3.5 text-[22px] leading-tight md:text-[25px]">
        {heading(entries.length)}
      </h2>
      <ul>
        {rows.map(({ status, games }) => (
          <li
            key={status}
            className={`relative grid min-h-[46px] grid-cols-[122px_minmax(0,1fr)] gap-3 border-t border-edge-subtle py-[5px] md:grid-cols-[150px_minmax(0,1fr)] ${look.row}`}
          >
            <Link
              to={`/backlog?status=${status}`}
              className="flex min-h-[44px] items-center gap-2 text-[15px] font-medium decoration-brand underline-offset-4 after:absolute after:inset-0 hover:underline md:gap-[9px] md:text-base"
            >
              <StatusMark status={status} size={15} />
              {STATUS_LABEL[status]}{' '}
              <span className="text-content-muted">{games.length}</span>
            </Link>
            <Marks
              status={status}
              games={games}
              look={look}
              onPoint={handlePoint}
            />
          </li>
        ))}
      </ul>
      {note && <Note {...note} />}
    </section>
  );
}

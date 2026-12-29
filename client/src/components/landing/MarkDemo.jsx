import { useState } from 'react';
import cover from '../../assets/landing/thirteen-lanterns.webp';
import { STATUS_LABEL } from '../../lib/status.js';
import { StatusMark } from '../ui/StatusMark.jsx';

const GAME = 'Thirteen Lanterns';

// One game's way through Hundo, in the order it usually happens.
const STORY = {
  wishlist: {
    happened: 'Someone told you about it.',
    result: 'It’s on your wishlist, so you won’t forget the name.',
  },
  backlog: {
    happened: 'You bought it in a sale.',
    result: 'It’s in the pile, where you can see it.',
  },
  playing: {
    happened: 'You’re halfway through.',
    result: 'It stays at the top until you’re done.',
    hours: '31.5 h',
  },
  completed: {
    happened: 'You finished it.',
    result: 'It gets a full stop, and you get the last word.',
    hours: '74.5 h',
    rating: '10/10',
    note: 'Every lantern lit.',
  },
  dropped: {
    happened: 'You put it down.',
    result: 'Not every game is for you. It’s out of the pile.',
  },
};

function Figure({ children }) {
  return (
    <b className="whitespace-nowrap font-serif text-[22px] font-normal text-content md:text-[26px]">
      {children}
    </b>
  );
}

function Chapter({ status }) {
  const { happened, result, hours, rating, note } = STORY[status];
  return (
    <>
      <p className="text-content-muted md:text-[17px]">
        <b className="font-semibold text-content">{happened}</b> {result}
      </p>
      {hours && (
        <p className="mt-2.5 text-content-muted">
          {rating && (
            <>
              <Figure>{rating}</Figure> ·{' '}
            </>
          )}
          <Figure>{hours}</Figure>
          {!rating && ' so far'}
        </p>
      )}
      {note && <p className="mt-1 font-serif text-[19px]">{note}</p>}
    </>
  );
}

// Press a mark and the game changes. Nothing here is saved or sent.
export function MarkDemo() {
  const [status, setStatus] = useState('playing');

  return (
    <div className="w-full overflow-hidden rounded-2xl bg-surface-card">
      <img
        src={cover}
        alt=""
        width="1080"
        height="608"
        className="h-44 w-full object-cover object-[50%_70%] md:h-[270px]"
      />
      <div className="px-[18px] pb-4 pt-[18px] md:px-7 md:pb-5 md:pt-6">
        <h2 className="mb-1.5 text-2xl leading-tight md:text-[30px]">{GAME}</h2>
        <div className="grid *:col-start-1 *:row-start-1">
          {/* The longest text keeps the card's height, so nothing jumps. */}
          {Object.keys(STORY).map((each) => (
            <div key={each} aria-hidden className="invisible">
              <Chapter status={each} />
            </div>
          ))}
          <div aria-live="polite">
            <Chapter status={status} />
          </div>
        </div>
      </div>
      <div
        role="group"
        aria-label={`Where ${GAME} stands`}
        className="grid grid-cols-5 border-t border-edge"
      >
        {Object.keys(STORY).map((each) => (
          <button
            key={each}
            type="button"
            aria-pressed={each === status}
            onClick={() => setStatus(each)}
            className={`flex flex-col items-center gap-[7px] border-l border-t-[3px] border-l-edge pb-3 pt-[13px] text-xs font-medium !-outline-offset-2 transition-colors first:border-l-0 md:gap-[9px] md:pb-4 md:pt-4 md:text-sm ${
              each === status
                ? 'border-t-brand bg-surface-input text-content'
                : 'border-t-transparent text-content-muted hover:text-content'
            }`}
          >
            <span className="md:hidden">
              <StatusMark status={each} size={26} />
            </span>
            <span className="hidden md:block">
              <StatusMark status={each} size={34} />
            </span>
            <span className="max-[359px]:text-[10.5px]">
              {STATUS_LABEL[each]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

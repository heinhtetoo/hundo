import { useEffect, useRef, useState } from 'react';
import { Icon } from '../ui/Icon.jsx';
import { Modal } from '../ui/Modal.jsx';

const SWIPE_DISTANCE = 50;
const ROUND_BUTTON =
  'flex h-12 w-12 items-center justify-center rounded-full border-[1.5px] ' +
  'border-control bg-surface hover:border-content-muted';

function Viewer({ screenshots, startAt, onClose }) {
  const [index, setIndex] = useState(startAt);
  const touchStart = useRef(null);
  const total = screenshots.length;

  function step(change) {
    setIndex((current) => (current + change + total) % total);
  }

  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'ArrowRight') step(1);
      if (event.key === 'ArrowLeft') step(-1);
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  function handleTouchEnd(event) {
    const distance = event.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(distance) > SWIPE_DISTANCE) step(distance < 0 ? 1 : -1);
  }

  return (
    <Modal
      label="Screenshots"
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-surface p-0"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-[18px] py-2 md:px-6 md:py-4">
          <p role="status">
            {index + 1} of {total}
          </p>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="-mr-2.5 flex h-11 w-11 items-center justify-center"
          >
            <Icon name="close" size={24} />
          </button>
        </div>
        <img
          src={screenshots[index].image}
          alt={`Screenshot ${index + 1} of ${total}`}
          onTouchStart={(event) => {
            touchStart.current = event.touches[0].clientX;
          }}
          onTouchEnd={handleTouchEnd}
          className="min-h-0 w-full flex-1 touch-pan-y object-contain md:px-6"
        />
        <div className="flex justify-center gap-4 pb-8 pt-5 md:pb-6">
          {total > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous screenshot"
                onClick={() => step(-1)}
                className={ROUND_BUTTON}
              >
                <Icon name="left" size={20} />
              </button>
              <button
                type="button"
                aria-label="Next screenshot"
                onClick={() => step(1)}
                className={ROUND_BUTTON}
              >
                <Icon name="right" size={20} />
              </button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}

export function Screenshots({ screenshots }) {
  const [openAt, setOpenAt] = useState(null);
  if (screenshots.length === 0) return null;

  return (
    <section>
      <h2 className="mb-3 text-[23px] leading-tight md:text-[25px]">
        Screenshots
      </h2>
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-3">
        {screenshots.map((shot, index) => (
          <button
            key={shot.id}
            type="button"
            aria-label={`Open screenshot ${index + 1} of ${screenshots.length}`}
            onClick={() => setOpenAt(index)}
            className="overflow-hidden rounded-[9px] transition-opacity hover:opacity-90"
          >
            <img
              src={shot.image}
              alt=""
              loading="lazy"
              className="aspect-video w-full object-cover"
            />
          </button>
        ))}
      </div>
      {openAt !== null && (
        <Viewer
          screenshots={screenshots}
          startAt={openAt}
          onClose={() => setOpenAt(null)}
        />
      )}
    </section>
  );
}

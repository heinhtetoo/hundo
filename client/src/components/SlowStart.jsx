import { useEffect, useState } from 'react';
import { PlainBar } from './PlainBar.jsx';

const UNTIL_RING = 1000;
const UNTIL_WORDS = 5000;

function useElapsed(milliseconds) {
  const [hasElapsed, setHasElapsed] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setHasElapsed(true), milliseconds);
    return () => clearTimeout(timer);
  }, [milliseconds]);
  return hasElapsed;
}

function FillingRing() {
  const [isFilling, setIsFilling] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsFilling(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      aria-hidden
      className="h-[86px] w-[86px] overflow-hidden rounded-full border-[3.5px] border-control"
    >
      <div
        className={`h-full origin-bottom bg-edge duration-[20s] ease-out motion-safe:transition-transform ${
          isFilling ? 'scale-y-90' : 'scale-y-0'
        }`}
      />
    </div>
  );
}

// Nothing for a moment, because usually the answer is already there. Then a
// quiet sign of life, and words when it really takes long.
export function SlowStart() {
  const showsRing = useElapsed(UNTIL_RING);
  const showsWords = useElapsed(UNTIL_WORDS);

  if (!showsRing) return null;
  return (
    <div className="flex min-h-screen flex-col">
      <PlainBar />
      <main
        role="status"
        aria-label="Loading Hundo"
        className="flex flex-1 flex-col items-center justify-center gap-5 px-[18px] pb-24 text-center"
      >
        <FillingRing />
        {showsWords && (
          <p className="text-content-muted">
            Hundo is waking up.
            <br />
            This can take a moment.
          </p>
        )}
      </main>
    </div>
  );
}

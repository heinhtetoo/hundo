import { useEffect, useRef } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { PileRing } from './PileRing.jsx';

// Below the words on narrow screens: partly out of view beside a form, or whole
// when its picture has something to say.
const RING_BELOW =
  'mt-auto ml-auto w-[300px] -mr-[62px] md:w-[460px] md:-mr-[92px] ' +
  'max-lg:[@media(max-height:639px)]:hidden';
const PARTLY = '-mb-[92px] md:-mb-36';
const WHOLE = '-mb-3.5 max-md:-mr-[34px]';
const RING_BESIDE =
  'lg:absolute lg:-right-[110px] lg:top-1/2 lg:m-0 lg:-translate-y-1/2 ' +
  'lg:w-[min(720px,calc(100vw-560px))]';

// Words on the left and a large ring beside them, for pages that stand alone:
// the login pages, and the ones that say what went wrong.
export function RingPage({
  title,
  tab = title.replace(/[.?]$/, ''),
  lead,
  picture,
  level,
  isBroken,
  isPictureWhole = false,
  children,
}) {
  const headingRef = useRef(null);
  const firstTitle = useRef(title);
  usePageTitle(tab);

  // A page that turns into its next step says so to screen readers.
  useEffect(() => {
    if (title === firstTitle.current) return;
    firstTitle.current = null;
    headingRef.current.focus();
  }, [title]);

  return (
    <div className="flex flex-1 overflow-hidden">
      <div className="page relative flex flex-col pt-[34px] md:pt-16 lg:pb-11 lg:pt-28">
        <div className="relative z-10 max-w-[420px] pb-4">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-balance text-[33px] leading-[1.1] outline-none md:text-[44px]"
          >
            {title}
          </h1>
          <p className="mb-6 mt-2 text-[16.5px] text-content-muted md:mb-[30px] md:mt-2.5 md:text-[17.5px]">
            {lead}
          </p>
          {children}
        </div>
        <PileRing
          picture={picture}
          level={level}
          isBroken={isBroken}
          className={`pointer-events-none shrink-0 ${RING_BELOW} ${
            isPictureWhole ? WHOLE : PARTLY
          } ${RING_BESIDE}`}
        />
      </div>
    </div>
  );
}

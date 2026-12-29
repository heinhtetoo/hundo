import { useEffect, useRef } from 'react';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { AuthRing } from './AuthRing.jsx';

const RING_BELOW =
  'mt-auto -mb-[92px] ml-auto -mr-[62px] w-[300px] md:-mb-36 md:-mr-[92px] md:w-[460px] ' +
  'max-lg:[@media(max-height:639px)]:hidden';
const RING_BESIDE =
  'lg:absolute lg:-right-[110px] lg:top-1/2 lg:m-0 lg:-translate-y-1/2 ' +
  'lg:w-[min(720px,calc(100vw-560px))]';

// The frame of every login page: words and form on the left, the ring beside
// them, or below them on narrow screens.
export function AuthPage({
  title,
  tab = title.replace(/[.?]$/, ''),
  lead,
  level = 0,
  isBroken,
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
        <AuthRing
          level={level}
          isBroken={isBroken}
          className={`pointer-events-none shrink-0 ${RING_BELOW} ${RING_BESIDE}`}
        />
      </div>
    </div>
  );
}

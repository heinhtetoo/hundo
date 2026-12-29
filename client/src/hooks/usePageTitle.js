import { useEffect } from 'react';

const SITE = 'Hundo';

// The browser tab's title. Pages without one fall back to the site's name.
export function useWholeTitle(title) {
  useEffect(() => {
    document.title = title;
    return () => {
      document.title = SITE;
    };
  }, [title]);
}

export function usePageTitle(page) {
  useWholeTitle(page ? `${page} · ${SITE}` : SITE);
}

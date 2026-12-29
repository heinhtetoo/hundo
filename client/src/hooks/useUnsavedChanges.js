import { useCallback, useEffect, useState } from 'react';
import { useBeforeUnload, useBlocker } from 'react-router-dom';
import { setLeaveGuard } from '../lib/leaveGuard.js';

export function useUnsavedChanges(hasChanges) {
  const [waiting, setWaiting] = useState(null);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasChanges && currentLocation.pathname !== nextLocation.pathname,
  );
  const isBlocked = blocker.state === 'blocked';

  const ask = useCallback((action) => setWaiting(() => action), []);

  useBeforeUnload(
    useCallback(
      (event) => {
        if (hasChanges) event.preventDefault();
      },
      [hasChanges],
    ),
  );

  useEffect(() => {
    if (!hasChanges) return undefined;
    return setLeaveGuard(ask);
  }, [hasChanges, ask]);

  function stay() {
    if (isBlocked) blocker.reset();
    setWaiting(null);
  }

  function leave() {
    if (isBlocked) blocker.proceed();
    waiting?.();
    setWaiting(null);
  }

  return { isAsking: isBlocked || waiting !== null, ask, stay, leave };
}

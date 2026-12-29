import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { PlainBar } from './PlainBar.jsx';
import { SiteCredit } from './SiteCredit.jsx';
import Button from './ui/Button.jsx';
import { RingPage } from './ui/RingPage.jsx';

// Hundo couldn't even ask who is there. It asks again by itself as soon as the
// connection is back.
export function ServerDown() {
  const { checkSession } = useAuth();
  const [isTrying, setIsTrying] = useState(false);

  const tryAgain = useCallback(async () => {
    setIsTrying(true);
    await checkSession();
    setIsTrying(false);
  }, [checkSession]);

  useEffect(() => {
    window.addEventListener('online', tryAgain);
    return () => window.removeEventListener('online', tryAgain);
  }, [tryAgain]);

  return (
    <div className="flex min-h-screen flex-col">
      <PlainBar />
      <main className="flex flex-1 flex-col">
        <RingPage
          title="Hundo isn’t answering"
          lead="Check your connection, or try again in a moment. Your games are safe."
          isBroken
        >
          <Button
            className="h-[50px] max-md:w-full"
            onClick={tryAgain}
            disabled={isTrying}
          >
            {isTrying ? 'Trying again…' : 'Try again'}
          </Button>
        </RingPage>
      </main>
      <SiteCredit />
    </div>
  );
}

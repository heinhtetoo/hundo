import { Link } from 'react-router-dom';
import Button from './ui/Button.jsx';
import { RingPage } from './ui/RingPage.jsx';

export const BACKLOG = { to: '/backlog', label: 'Back to backlog' };
export const START_PAGE = { to: '/', label: 'Go to the start page' };

export function CrashPage({ wayOut = BACKLOG, onLeave, isWholeFrame }) {
  return (
    <div role="alert" className="flex flex-1 flex-col">
      <RingPage
        title="This page fell over"
        lead="Something in it broke. Your games are safe."
        picture="fallen"
        isPictureWhole
      >
        <div className="flex flex-wrap gap-3">
          <Button
            className="h-[50px] max-md:flex-1"
            onClick={() => window.location.reload()}
          >
            Reload the page
          </Button>
          <Button
            as={Link}
            to={wayOut.to}
            // When the frame itself broke, only a fresh start gets rid of it.
            reloadDocument={isWholeFrame}
            onClick={onLeave}
            variant="outline"
            className="h-[50px] max-md:flex-1"
          >
            {wayOut.label}
          </Button>
        </div>
      </RingPage>
    </div>
  );
}

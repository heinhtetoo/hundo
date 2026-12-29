import { useAuth } from '../context/AuthContext.jsx';
import { BACKLOG, CrashPage, START_PAGE } from './CrashPage.jsx';
import { PlainBar } from './PlainBar.jsx';

// The last resort, when something around the pages breaks.
export function FrameCrash() {
  const { isAuthenticated } = useAuth();
  return (
    <div className="flex min-h-screen flex-col">
      <PlainBar />
      <main className="flex flex-1 flex-col">
        <CrashPage
          wayOut={isAuthenticated ? BACKLOG : START_PAGE}
          isWholeFrame
        />
      </main>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { BACKLOG, START_PAGE } from '../components/CrashPage.jsx';
import Button from '../components/ui/Button.jsx';
import { RingPage } from '../components/ui/RingPage.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function NotFoundPage() {
  const { isAuthenticated } = useAuth();
  const wayOut = isAuthenticated ? BACKLOG : START_PAGE;
  return (
    <RingPage
      title="This page isn’t in the pile"
      lead="The address may be old or mistyped."
      picture="missing"
      isPictureWhole
    >
      <Button as={Link} to={wayOut.to} className="h-[50px] max-md:w-full">
        {wayOut.label}
      </Button>
    </RingPage>
  );
}

import { Link, Navigate } from 'react-router-dom';
import backlogNarrow from '../assets/landing/backlog-narrow.webp';
import backlogWide from '../assets/landing/backlog-wide.webp';
import { MarkDemo } from '../components/landing/MarkDemo.jsx';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useWholeTitle } from '../hooks/usePageTitle.js';

const HEADING = 'text-balance text-3xl leading-tight md:text-[42px]';

function CreateAccount({ className = '' }) {
  return (
    <Button
      as={Link}
      to="/register"
      size="lg"
      className={`!px-7 ${className}`}
    >
      Create account
    </Button>
  );
}

function Hero() {
  return (
    <section className="page grid items-center gap-9 pb-12 pt-9 md:pb-20 md:pt-14 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_540px] xl:gap-[70px]">
      <div>
        <h1 className="text-balance text-[44px] leading-[1.06] md:text-[64px] xl:text-[76px]">
          You don’t have to finish them all.
        </h1>
        <p className="mb-6 mt-4 max-w-[470px] text-lg text-content-muted md:mb-8 md:mt-6 md:text-xl">
          But it helps to know where each one stands.{' '}
          <span className="whitespace-nowrap">Press a mark and see.</span>
        </p>
        <div className="flex flex-wrap gap-3">
          <CreateAccount className="flex-1 md:flex-none" />
          <Button
            as={Link}
            to="/login"
            variant="outline"
            size="lg"
            className="!px-7"
          >
            Sign in
          </Button>
        </div>
      </div>
      <MarkDemo />
    </section>
  );
}

function WholeScreen() {
  return (
    <section className="page">
      <div className="border-t border-edge pb-12 pt-10 md:pb-20 md:pt-14">
        <h2 className={HEADING}>Now do that for all of them</h2>
        <p className="mb-6 mt-2 text-content-muted md:mb-8 md:mt-3 md:text-lg">
          The games you’re playing on top, then the pile, then everything you’ve
          finished.
        </p>
        <picture>
          <source
            media="(max-width: 767px)"
            srcSet={backlogNarrow}
            width="780"
            height="1300"
          />
          <img
            src={backlogWide}
            alt="Hundo’s backlog, with three games you’re playing at the top and the rest sorted by status below"
            width="2400"
            height="1500"
            loading="lazy"
            className="h-auto w-full rounded-[14px] border-[1.5px] border-edge"
          />
        </picture>
      </div>
    </section>
  );
}

function Chosen({ children }) {
  return <span className="border-b-2 border-brand">{children}</span>;
}

function NextOne() {
  return (
    <section className="page">
      <div className="border-t border-edge pb-16 pt-10 md:pb-24 md:pt-14">
        <h2 className="text-balance text-[26px] leading-tight md:text-[33px]">
          And when you want another, just ask
        </h2>
        <p className="mb-7 mt-4 font-serif text-[27px] leading-[1.56] md:mb-9 md:mt-6 md:text-[34px] lg:text-[40px] lg:leading-[1.5]">
          “Show me <Chosen>RPG</Chosen> games on{' '}
          <Chosen>Nintendo Switch</Chosen> from any year, best rated first.”
        </p>
        <CreateAccount />
      </div>
    </section>
  );
}

export default function LandingPage() {
  const { isAuthenticated, isProbablySignedIn } = useAuth();
  useWholeTitle('Hundo: keep track of your games');

  if (isAuthenticated) return <Navigate to="/backlog" replace />;
  if (isProbablySignedIn) return null;

  return (
    <>
      <Hero />
      <WholeScreen />
      <NextOne />
    </>
  );
}

import { Logo } from './ui/Logo.jsx';

// Only the logo, for moments when it isn't known who is there.
export function PlainBar() {
  return (
    <header className="border-b border-edge-subtle">
      <div className="page flex h-[60px] items-center md:h-[70px]">
        <a href="/" className="flex h-11 items-center">
          <Logo className="h-[26px] md:h-[30px]" />
        </a>
      </div>
    </header>
  );
}

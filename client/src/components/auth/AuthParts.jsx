import { Link } from 'react-router-dom';
import Button from '../ui/Button.jsx';

export function WideButton({ className = '', ...props }) {
  return (
    <Button
      className={`mt-2 h-[50px] w-full !text-[16.5px] ${className}`}
      {...props}
    />
  );
}

export function Note({ isError, children }) {
  return (
    <div
      role={isError ? 'alert' : undefined}
      className={`mb-3.5 rounded-[9px] border-[1.5px] bg-surface px-[15px] py-3 text-[15.5px] ${
        isError ? 'border-danger' : 'border-edge text-content-muted'
      }`}
    >
      {children}
    </div>
  );
}

export function Aside({ children }) {
  return (
    <p className="mt-5 text-[15.5px] text-content-muted">{children}</p>
  );
}

export function TextButton({ className = '', ...props }) {
  return (
    <button
      type="button"
      className={`link whitespace-nowrap disabled:opacity-60 ${className}`}
      {...props}
    />
  );
}

// The public demo can't always deliver email, so the server hands out the link.
export function DemoNote({ token }) {
  if (!token) return null;
  return (
    <Note>
      <b className="font-semibold text-content">Demo mode:</b> emails may not
      arrive.{' '}
      <Link
        to={`/verify-email?token=${token}`}
        className="link whitespace-nowrap"
      >
        Verify here
      </Link>
    </Note>
  );
}

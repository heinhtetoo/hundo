import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Aside, TextButton } from '../components/auth/AuthParts.jsx';
import { EmailForm } from '../components/auth/EmailForm.jsx';
import { Note } from '../components/ui/Note.jsx';
import { RingPage } from '../components/ui/RingPage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useResend } from '../hooks/useResend.js';

function LinkSent({ email }) {
  const { requestPasswordReset } = useAuth();
  const { resend, isSending } = useResend(
    requestPasswordReset,
    'If there’s an account, a new link is on its way.',
  );
  return (
    <>
      <Note>
        Nothing there? Look in your spam folder, or{' '}
        <TextButton disabled={isSending} onClick={() => resend(email)}>
          send it again
        </TextButton>
        .
      </Note>
      <Aside>
        <Link to="/login" className="link">
          Back to sign in
        </Link>
      </Aside>
    </>
  );
}

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const [hasEmail, setHasEmail] = useState(false);
  const [sentTo, setSentTo] = useState(null);

  async function handleSend(email) {
    await requestPasswordReset(email);
    setSentTo(email);
  }

  if (sentTo) {
    return (
      <RingPage
        title="Check your inbox"
        level={0.5}
        lead={
          <>
            If there’s an account for{' '}
            <b className="break-words font-semibold text-content">{sentTo}</b>,
            a link is on its way. It works for 1 hour.
          </>
        }
      >
        <LinkSent email={sentTo} />
      </RingPage>
    );
  }

  return (
    <RingPage
      title="Forgot your password?"
      lead="We’ll email you a link to set a new one."
      level={hasEmail ? 0.25 : 0}
    >
      <EmailForm
        button="Send link"
        onSend={handleSend}
        onValidChange={setHasEmail}
      />
      <Aside>
        Remembered it?{' '}
        <Link to="/login" className="link">
          Sign in
        </Link>
      </Aside>
    </RingPage>
  );
}

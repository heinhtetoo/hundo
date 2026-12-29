import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useSearchParams } from 'react-router-dom';
import { Aside, DemoNote, WideButton } from '../components/auth/AuthParts.jsx';
import { AuthPage } from '../components/auth/AuthPage.jsx';
import { EmailForm } from '../components/auth/EmailForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const BAD_LINK = ['INVALID_TOKEN', 'VALIDATION_ERROR'];

function NewLinkForm() {
  const { resendVerification } = useAuth();
  const [demoToken, setDemoToken] = useState(null);

  async function handleSend(email) {
    setDemoToken(await resendVerification(email));
    toast.success('If that email needs verifying, a new link is on its way.');
  }

  return (
    <>
      <DemoNote token={demoToken} />
      <EmailForm button="Send a new link" onSend={handleSend} />
    </>
  );
}

function SignInLink({ children }) {
  return (
    <Link to="/login" className="link whitespace-nowrap">
      {children}
    </Link>
  );
}

function VerifyLink({ token }) {
  const { verifyEmail } = useAuth();
  const [step, setStep] = useState('ready');

  // Verifying waits for a press on purpose: mail programs open links by
  // themselves, and that would use this one up.
  async function handleVerify() {
    setStep('checking');
    try {
      await verifyEmail(token);
      setStep('verified');
    } catch (error) {
      if (BAD_LINK.includes(error.code)) setStep('expired');
      else setStep(error.code === 'RATE_LIMIT_EXCEEDED' ? 'waiting' : 'failed');
    }
  }

  if (step === 'verified') {
    return (
      <AuthPage
        title="You’re all set."
        lead="Your email is verified. Sign in and start your pile."
        level={1}
      >
        <WideButton as={Link} to="/login">
          Sign in
        </WideButton>
      </AuthPage>
    );
  }
  if (step === 'expired') {
    return (
      <AuthPage
        title="This link doesn’t work any more"
        lead={
          <>
            It has expired, or it was used already. If you’ve verified your
            email, just <SignInLink>sign in</SignInLink>.
          </>
        }
        isBroken
      >
        <NewLinkForm />
      </AuthPage>
    );
  }
  if (step === 'failed' || step === 'waiting') {
    const isWaiting = step === 'waiting';
    return (
      <AuthPage
        title={isWaiting ? 'Too many tries' : 'Hundo isn’t answering'}
        lead={
          isWaiting
            ? 'Please wait 15 minutes, then try again.'
            : 'This isn’t about your link. Check your connection, or try again in a moment.'
        }
        isBroken
      >
        <WideButton onClick={handleVerify}>Try again</WideButton>
      </AuthPage>
    );
  }
  const isChecking = step === 'checking';
  return (
    <AuthPage
      title="Verify your email"
      lead="One press, and your account is ready."
      level={0.5}
    >
      <WideButton onClick={handleVerify} disabled={isChecking}>
        {isChecking ? 'Verifying…' : 'Verify my email'}
      </WideButton>
      <Aside>The link works for 24 hours.</Aside>
    </AuthPage>
  );
}

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token');

  if (token) return <VerifyLink key={token} token={token} />;
  return (
    <AuthPage
      title="Part of the link is missing"
      lead="Open it again from the email, or copy the whole address. You can also ask for a new link here."
      isBroken
    >
      <NewLinkForm />
    </AuthPage>
  );
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { apiFetch } from '../lib/api.js';
import { postAuth } from '../lib/authApi.js';
import { clearDraft } from '../lib/entryDraft.js';
import { rememberSignedIn, wasSignedIn } from '../lib/sessionHint.js';

const STILL_SIGNED_IN =
  'You’re still signed in. Hundo isn’t answering, so please try again.';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUnreachable, setIsUnreachable] = useState(false);
  const [wasSignedInBefore] = useState(wasSignedIn);
  const [hasSignedOut, setHasSignedOut] = useState(false);
  const [hasSessionEnded, setHasSessionEnded] = useState(false);
  const queryClient = useQueryClient();
  const userRef = useRef(null);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    if (!isLoading && !isUnreachable) rememberSignedIn(user !== null);
  }, [user, isLoading, isUnreachable]);

  // Being signed out and not being able to ask are two different answers.
  const checkSession = useCallback(async () => {
    try {
      const res = await apiFetch('/api/v1/auth/me');
      if (res.status >= 500) throw new Error('The server is unreachable');
      const data = res.ok ? await res.json() : null;
      setUser(data?.user ?? null);
      setIsUnreachable(false);
    } catch {
      setIsUnreachable(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    function handleExpired() {
      if (userRef.current !== null || wasSignedInBefore) {
        setHasSessionEnded(true);
      }
      setUser(null);
      queryClient.clear();
    }
    window.addEventListener('auth:expired', handleExpired);
    return () => window.removeEventListener('auth:expired', handleExpired);
  }, [queryClient, wasSignedInBefore]);

  async function login(email, password) {
    const data = await postAuth('login', { email, password });
    setHasSignedOut(false);
    setHasSessionEnded(false);
    setUser(data.user);
    return data.user;
  }

  async function register(email, password) {
    const data = await postAuth('register', { email, password });
    return data._verifyToken ?? null;
  }

  async function resendVerification(email) {
    const data = await postAuth('resend-verification', { email });
    return data._verifyToken ?? null;
  }

  async function verifyEmail(token) {
    await postAuth('verify-email', { token });
  }

  async function requestPasswordReset(email) {
    await postAuth('forgot-password', { email });
  }

  async function resetPassword(token, password) {
    await postAuth('reset-password', { token, password });
  }

  async function logout() {
    try {
      const res = await apiFetch('/api/v1/auth/logout', { method: 'POST' });
      if (!res.ok) throw new Error('Signing out was refused');
    } catch {
      toast.error(STILL_SIGNED_IN);
      return;
    }
    clearDraft();
    setHasSignedOut(true);
    setHasSessionEnded(false);
    setUser(null);
    queryClient.clear();
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        isProbablySignedIn: !!user || (isLoading && wasSignedInBefore),
        isUnreachable,
        hasSignedOut,
        hasSessionEnded,
        checkSession,
        login,
        register,
        logout,
        resendVerification,
        verifyEmail,
        requestPasswordReset,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

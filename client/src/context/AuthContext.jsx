import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { apiFetch } from '../lib/api.js';
import { postAuth } from '../lib/authApi.js';
import { rememberSignedIn, wasSignedIn } from '../lib/sessionHint.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [wasSignedInBefore] = useState(wasSignedIn);
  const [hasSignedOut, setHasSignedOut] = useState(false);
  const queryClient = useQueryClient();
  const userRef = useRef(null);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    if (!isLoading) rememberSignedIn(user !== null);
  }, [user, isLoading]);

  useEffect(() => {
    apiFetch('/api/v1/auth/me')
      .then(res => (res.ok ? res.json() : null))
      .then(data => setUser(data?.user ?? null))
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    function onExpired() {
      const hadUser = userRef.current !== null;
      setUser(null);
      queryClient.clear();
      if (hadUser) {
        toast.error('Session expired — please sign in again');
      }
    }
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [queryClient]);

  async function login(email, password) {
    const data = await postAuth('login', { email, password });
    setHasSignedOut(false);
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
    await apiFetch('/api/v1/auth/logout', { method: 'POST' });
    setHasSignedOut(true);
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
        hasSignedOut,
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

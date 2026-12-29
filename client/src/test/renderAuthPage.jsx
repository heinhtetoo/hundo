import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { Toaster } from 'react-hot-toast';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { vi } from 'vitest';
import ProtectedRoute from '../components/ProtectedRoute.jsx';
import { GuestOnly } from '../components/auth/GuestOnly.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage.jsx';
import { LoginPage } from '../pages/LoginPage.jsx';
import { RegisterPage } from '../pages/RegisterPage.jsx';
import { ResetPasswordPage } from '../pages/ResetPasswordPage.jsx';
import { VerifyEmailPage } from '../pages/VerifyEmailPage.jsx';

export const OFFLINE = 'offline';
export const SERVER_DOWN = [500, { error: { code: 'INTERNAL_ERROR' } }];

export function refuse(status, code) {
  return [status, { error: { message: 'Server text', code } }];
}

// Answers by the last part of the address, such as { login: [200, {…}] }.
export function stubServer(answers = {}) {
  // jsdom has no matchMedia, which the messages ask about reduced motion.
  window.matchMedia = () => ({ matches: false });
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) => {
      const name = String(url).split('/').pop();
      const answer = answers[name] ?? refuse(401, 'UNAUTHORIZED');
      if (answer === OFFLINE) throw new TypeError('Failed to fetch');
      const [status, body] = answer;
      return { ok: status < 300, status, json: async () => body };
    }),
  );
}

function Inside() {
  const { pathname, search } = useLocation();
  return <p>Inside: {pathname + search}</p>;
}

export function renderAuthPage(address) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[address]}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
            <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="*" element={<ProtectedRoute><Inside /></ProtectedRoute>} />
          </Routes>
          <Toaster />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

import {
  Outlet,
  Route,
  RouterProvider,
  ScrollRestoration,
  createBrowserRouter,
  createRoutesFromElements,
} from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { GuestOnly } from './components/auth/GuestOnly.jsx';
import { AnyLayout } from './components/AnyLayout.jsx';
import { FrameCrash } from './components/FrameCrash.jsx';
import PublicLayout from './components/PublicLayout.jsx';
import { AppLayout } from './components/AppLayout.jsx';
import LandingPage from './pages/LandingPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { BacklogPage } from './pages/BacklogPage.jsx';
import { GameDetailPage } from './pages/GameDetailPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { DiscoverPage } from './pages/DiscoverPage.jsx';
import { VerifyEmailPage } from './pages/VerifyEmailPage.jsx';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage.jsx';
import { ResetPasswordPage } from './pages/ResetPasswordPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';

const queryClient = new QueryClient();

function Root() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  );
}

function protect(page) {
  return <ProtectedRoute>{page}</ProtectedRoute>;
}

function guestOnly(page) {
  return <GuestOnly>{page}</GuestOnly>;
}

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<Root />} errorElement={<FrameCrash />}>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={guestOnly(<LoginPage />)} />
        <Route path="/register" element={guestOnly(<RegisterPage />)} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      <Route element={<AppLayout />}>
        <Route path="/backlog" element={protect(<BacklogPage />)} />
        <Route path="/games/:id" element={protect(<GameDetailPage />)} />
        <Route path="/profile" element={protect(<ProfilePage />)} />
        <Route path="/discover" element={protect(<DiscoverPage />)} />
      </Route>

      <Route element={<AnyLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Route>,
  ),
);

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  );
}

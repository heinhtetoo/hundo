export const API_BASE = import.meta.env.VITE_API_URL ?? '';

const AUTH_PATHS = [
  '/api/v1/auth/refresh',
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/auth/logout',
];

const RENEWED = 'renewed';
const REFUSED = 'refused';
const UNREACHABLE = 'unreachable';

let refreshPromise = null;

function isAuthPath(path) {
  return AUTH_PATHS.some(authPath => path.startsWith(authPath));
}

function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE}/api/v1/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    })
      .then(res => {
        if (res.ok) return RENEWED;
        return res.status >= 500 ? UNREACHABLE : REFUSED;
      })
      .catch(() => UNREACHABLE)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiFetch(path, options = {}) {
  const requestOptions = { credentials: 'include', ...options };
  const response = await fetch(`${API_BASE}${path}`, requestOptions);

  if (response.status !== 401 || isAuthPath(path)) {
    return response;
  }

  const outcome = await refreshAccessToken();
  // An outage says nothing about the session, so it mustn't end it.
  if (outcome === UNREACHABLE) throw new Error('The server is unreachable');
  if (outcome === REFUSED) {
    window.dispatchEvent(new Event('auth:expired'));
    return response;
  }

  return fetch(`${API_BASE}${path}`, requestOptions);
}

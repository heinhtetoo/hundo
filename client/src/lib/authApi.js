import { apiFetch } from './api.js';

const UNAVAILABLE = 'UNAVAILABLE';

const MESSAGES = {
  INVALID_CREDENTIALS: 'That email and password don’t match.',
  EMAIL_TAKEN: 'There’s already an account with this email.',
  VALIDATION_ERROR: 'Please check what you typed, and try again.',
  RATE_LIMIT_EXCEEDED:
    'Too many tries. Please wait 15 minutes, then try again.',
  [UNAVAILABLE]:
    'Hundo isn’t answering. Check your connection, or try again in a moment.',
};

export function describeAuthError(error) {
  return MESSAGES[error.code] ?? MESSAGES[UNAVAILABLE];
}

function makeError(code) {
  const error = new Error(MESSAGES[code] ?? code);
  error.code = code;
  return error;
}

// Every failure becomes an error with a code, so no page can mistake an outage
// for success, or for a bad link.
export async function postAuth(path, body) {
  let response;
  try {
    response = await apiFetch(`/api/v1/auth/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw makeError(UNAVAILABLE);
  }
  const data = await response.json().catch(() => null);
  if (response.ok) return data ?? {};
  const code = response.status < 500 && data?.error?.code;
  throw makeError(code || UNAVAILABLE);
}

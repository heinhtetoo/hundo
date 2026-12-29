const KEY = 'hundo:was-signed-in';

// Only a hint for what to draw while the server is asked. It grants nothing.
export function rememberSignedIn(isSignedIn) {
  try {
    if (isSignedIn) localStorage.setItem(KEY, 'yes');
    else localStorage.removeItem(KEY);
  } catch {
    // Storage can be blocked; then there is simply no hint.
  }
}

export function wasSignedIn() {
  try {
    return localStorage.getItem(KEY) === 'yes';
  } catch {
    return false;
  }
}

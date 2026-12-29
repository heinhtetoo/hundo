const KEY = 'hundo:email';

// Carries the address from one login page to the next, while the tab is open.
export function recallEmail() {
  try {
    return sessionStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
}

export function rememberEmail(email) {
  try {
    if (email) sessionStorage.setItem(KEY, email);
    else sessionStorage.removeItem(KEY);
  } catch {
    // Storage can be blocked; then the address is simply typed again.
  }
}

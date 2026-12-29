// Lets a page with unsaved changes ask first when something other than a link,
// such as signing out, would lose them.
let guard = null;

export function setLeaveGuard(nextGuard) {
  guard = nextGuard;
  return () => {
    if (guard === nextGuard) guard = null;
  };
}

export function confirmLeaving(action) {
  if (guard) guard(action);
  else action();
}

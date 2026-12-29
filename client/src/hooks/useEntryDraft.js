import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { clearDraft, keepDraft, recallDraft } from '../lib/entryDraft.js';

// When the session ends while an entry has unsaved changes, they wait in this
// tab and are back in the form after signing in again.
export function useEntryDraft(form, gameId) {
  const { user } = useAuth();
  const { getValues, setValue, formState } = form;
  const [isRestored, setIsRestored] = useState(false);
  const isDirtyRef = useRef(false);
  isDirtyRef.current = formState.isDirty;
  const userId = user?.id;

  useEffect(() => {
    const values = userId && recallDraft({ userId, gameId });
    if (!values) return;
    for (const [name, value] of Object.entries(values)) {
      setValue(name, value, { shouldDirty: true });
    }
    setIsRestored(true);
  }, [userId, gameId, setValue]);

  // Let go of the kept copy only once the form really holds it.
  const isInForm = isRestored && formState.isDirty;
  useEffect(() => {
    if (isInForm) clearDraft();
  }, [isInForm]);

  useEffect(() => {
    function handleExpired() {
      if (!isDirtyRef.current) return;
      keepDraft({ userId, gameId, values: getValues() });
    }
    window.addEventListener('auth:expired', handleExpired);
    return () => window.removeEventListener('auth:expired', handleExpired);
  }, [userId, gameId, getValues]);

  return isInForm;
}

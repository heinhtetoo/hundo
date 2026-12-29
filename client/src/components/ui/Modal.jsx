import { useLayoutEffect, useRef } from 'react';

function show(dialog) {
  if (dialog.showModal) dialog.showModal();
  else dialog.setAttribute('open', '');
}

export function Modal({ label, onClose, className = '', children }) {
  const dialogRef = useRef(null);

  // Closing before the element goes hands the focus back to where it was.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    show(dialog);
    return () => dialog.close?.();
  }, []);

  function handleCancel(event) {
    event.preventDefault();
    onClose();
  }

  // A second Escape closes the dialog whatever we say, so open it again and ask.
  function handleForcedClose() {
    if (dialogRef.current.open) return;
    show(dialogRef.current);
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      onCancel={handleCancel}
      onClose={handleForcedClose}
      className={`text-content backdrop:bg-black/75 ${className}`}
    >
      {children}
    </dialog>
  );
}

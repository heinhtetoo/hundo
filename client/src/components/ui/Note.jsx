export function Note({ isError, children }) {
  return (
    <div
      role={isError ? 'alert' : undefined}
      className={`mb-3.5 rounded-[9px] border-[1.5px] bg-surface px-[15px] py-3 text-[15.5px] ${
        isError ? 'border-danger' : 'border-edge text-content-muted'
      }`}
    >
      {children}
    </div>
  );
}

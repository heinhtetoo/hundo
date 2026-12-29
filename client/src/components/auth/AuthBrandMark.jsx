import Logo from '../ui/Logo.jsx';

export default function AuthBrandMark() {
  return (
    <div className="lg:hidden relative flex flex-col items-center gap-2.5 px-6 pt-9 pb-[22px]">
      <div
        className="absolute inset-x-0 top-0 h-40 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgb(var(--accent) / 0.07) 0%, transparent 100%)',
        }}
      />
      <Logo variant="icon" className="relative z-10 h-14" />
      <p className="relative z-10 text-[12px] font-semibold text-content-muted">
        Built for completionists.
      </p>
    </div>
  );
}

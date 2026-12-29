import Logo from '../ui/Logo.jsx';

const SPINES = [
  { gradient: 'rgb(var(--line)), rgb(var(--line))', done: false },
  { gradient: 'rgb(var(--card)), rgb(var(--line))', done: true },
  { gradient: 'rgb(var(--card)), rgb(var(--line))', done: false },
  { gradient: 'rgb(var(--card)), rgb(var(--line))', done: true },
  { gradient: 'rgb(var(--card)), rgb(var(--line))', done: false },
  { gradient: 'rgb(var(--card)), rgb(var(--line))', done: false },
  { gradient: 'rgb(var(--card)), rgb(var(--line))', done: true },
  { gradient: 'rgb(var(--line)), rgb(var(--line))', done: false },
];

export default function AuthBrandPanel() {
  return (
    <div
      className="hidden lg:flex w-[496px] shrink-0 flex-col items-center
                 justify-center px-[52px] py-[60px] relative overflow-hidden"
    >
      <div className="absolute inset-0 dot-grid pointer-events-none" />

      <Logo variant="icon" className="relative z-10 h-28 mb-4" />

      <h2 className="relative z-10 text-[28px] font-bold tracking-tight mb-2.5">
        Hundo
      </h2>
      <p className="relative z-10 text-[14px] font-semibold text-content-muted mb-3">
        Built for completionists.
      </p>
      <p className="relative z-10 text-[14px] leading-relaxed text-content-subtle text-center max-w-[280px]">
        Track your backlog, log completions, and discover what to play next.
      </p>

      <div className="relative z-10 flex gap-[5px] mt-[52px]">
        {SPINES.map((spine, i) => (
          <div
            key={i}
            className="relative w-9 h-[52px] rounded-[5px] shrink-0"
            style={{ background: `linear-gradient(148deg, ${spine.gradient})` }}
          >
            {spine.done && (
              <div className="absolute -top-1.5 -right-1.5 w-[15px] h-[15px] rounded-full bg-status-completed flex items-center justify-center text-[7px] font-bold text-brand-ink">
                ✓
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

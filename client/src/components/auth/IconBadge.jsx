export default function IconBadge({ children, corner, size = 96, className = '' }) {
  return (
    <div className={['relative', className].filter(Boolean).join(' ')}>
      <div
        className="glow absolute -inset-7 rounded-full"
        style={{ '--glow-color': 'rgb(var(--accent) / 0.13)' }}
      />
      <div
        className="relative rounded-full bg-surface-card flex items-center
                   justify-center text-content-muted
                   border-[1.5px] border-[rgb(var(--accent)_/_0.32)]
                   shadow-[0_0_0_8px_rgb(var(--accent)_/_0.05),0_0_0_18px_rgb(var(--accent)_/_0.025)]"
        style={{ width: size, height: size }}
      >
        {children}
        {corner}
      </div>
    </div>
  );
}

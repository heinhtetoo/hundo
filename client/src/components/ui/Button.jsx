const VARIANTS = {
  primary:
    'bg-brand text-brand-ink hover:bg-brand-hover hover:-translate-y-0.5 ' +
    'hover:shadow-[0_10px_28px_rgb(var(--accent)_/_0.38)]',
  secondary: 'bg-surface-input text-content hover:bg-edge hover:-translate-y-px',
  outline:
    'bg-transparent text-content border border-control ' +
    'hover:border-content-muted',
  danger: 'bg-status-dropped text-brand-ink hover:opacity-90',
  ghost: 'bg-transparent text-content-muted hover:text-content',
};

const SIZES = {
  sm: 'px-4 py-2 text-sm rounded-lg',
  md: 'px-5 py-2.5 text-[15px] rounded-lg',
  lg: 'px-10 py-4 text-base rounded-lg',
};

export default function Button({
  as: Tag = 'button',
  variant = 'primary',
  size = 'md',
  type,
  className = '',
  ...props
}) {
  const typeProp = Tag === 'button' ? { type: type ?? 'button' } : {};
  return (
    <Tag
      {...typeProp}
      className={[
        'inline-flex items-center justify-center gap-2 font-semibold',
        'cursor-pointer transition-all',
        'disabled:opacity-50 disabled:pointer-events-none',
        VARIANTS[variant],
        SIZES[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  );
}


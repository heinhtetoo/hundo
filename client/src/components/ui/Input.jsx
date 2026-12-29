import { forwardRef } from 'react';

const Input = forwardRef(function Input({ className = '', ...props }, ref) {
  return (
    <input
      ref={ref}
      className={[
        'w-full box-border px-4 py-3.5 rounded-[9px] text-[15px]',
        'bg-surface-input text-content border border-control',
        'transition-colors',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  );
});

export default Input;

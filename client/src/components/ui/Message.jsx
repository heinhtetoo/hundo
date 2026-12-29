export function Message({
  title,
  titleAs: Title = 'h1',
  ring,
  children,
  action,
}) {
  return (
    <div className="flex flex-col items-center py-20 text-center md:py-28">
      <svg aria-hidden width="112" height="112" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="33" fill="none" strokeWidth="17" {...ring} />
      </svg>
      <Title className="mb-2.5 mt-6 text-[29px] leading-tight md:text-[34px]">
        {title}
      </Title>
      <p className="mb-6 max-w-[320px] text-content-muted">{children}</p>
      {action}
    </div>
  );
}

export const WHOLE_RING = { stroke: 'rgb(var(--text))' };
export const BROKEN_RING = {
  stroke: 'rgb(var(--control))',
  strokeDasharray: '26 25.8',
};

export function GenreBars({ genres }) {
  if (genres.length === 0) return null;
  const most = genres[0].count;
  return (
    <section className="min-w-0">
      <h2 className="mb-3.5 text-[22px] leading-tight md:text-[25px]">
        Top genres
      </h2>
      <ul>
        {genres.map(({ genre, count }) => (
          <li
            key={genre}
            className="grid min-h-[46px] grid-cols-[122px_minmax(0,1fr)_30px] items-center gap-3 border-t border-edge-subtle py-1.5 md:min-h-[55px] md:grid-cols-[140px_minmax(0,1fr)_30px] md:gap-4"
          >
            <span className="font-medium leading-tight">{genre} </span>
            <span
              aria-hidden
              style={{ width: `${(count / most) * 100}%` }}
              className="h-2 rounded-r bg-content-subtle"
            />
            <b className="text-right font-semibold tabular-nums">{count}</b>
          </li>
        ))}
      </ul>
    </section>
  );
}

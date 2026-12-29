import { ORDERS, recentYears } from '../../lib/catalogue.js';
import { Icon } from '../ui/Icon.jsx';
import { NotLoaded } from './DiscoverStates.jsx';

// A normal menu that looks like a word in a sentence: the words are drawn, and
// the real select lies invisibly on top of them.
function Choice({ label, value, options, isChosen, after = '', onChange }) {
  const current =
    options.find((option) => option.value === value)?.label ??
    value.replaceAll('-', ' ');
  return (
    <span className="whitespace-nowrap">
      <span className="relative inline-flex max-w-full items-center gap-1">
        <select
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="peer absolute inset-0 w-full cursor-pointer appearance-none text-base text-content opacity-0"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span
          aria-hidden
          className={`inline-flex max-w-full items-center gap-1 border-b-2 leading-[1.22] transition-colors peer-hover:border-content peer-focus-visible:rounded-sm peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-brand ${
            isChosen ? 'border-brand' : 'border-control text-content-muted'
          }`}
        >
          <span className="truncate">{current}</span>
          <Icon name="chevron" size={19} />
        </span>
      </span>
      {after}
    </span>
  );
}

function toOptions(anyLabel, items = [], toValue) {
  return [
    { value: '', label: anyLabel },
    ...items.map((item) => ({ value: toValue(item), label: item.name })),
  ];
}

function missingChoices(genres, platforms) {
  const missing = [
    genres.isError && !genres.data && 'genre',
    platforms.isError && !platforms.data && 'platform',
  ].filter(Boolean);
  if (missing.length === 0) return null;
  return `The ${missing.join(' and ')} choices didn't load.`;
}

export function Sentence({
  filters,
  hasFilters,
  genres,
  platforms,
  setFilter,
  onClear,
}) {
  const { genre, platform, year, order } = filters;
  const genreOptions = toOptions('all', genres.data?.genres, (g) => g.slug);
  const platformOptions = toOptions(
    'any platform',
    platforms.data?.platforms,
    (p) => String(p.id),
  );
  const yearOptions = toOptions(
    'any year',
    recentYears().map((recent) => ({ name: String(recent) })),
    (recent) => recent.name,
  );
  const missing = missingChoices(genres, platforms);

  function retry() {
    if (genres.isError) genres.refetch();
    if (platforms.isError) platforms.refetch();
  }

  return (
    <div className="mb-6 md:mb-8">
      <h2 className="sr-only">All games</h2>
      <p className="font-serif text-[27px] leading-[1.56] md:text-[34px] lg:text-[40px] lg:leading-[1.5]">
        Show me{' '}
        {genres.data || !genres.isError ? (
          <Choice
            label="Genre"
            value={genre}
            options={genreOptions}
            isChosen={Boolean(genre)}
            onChange={(value) => setFilter('genre', value)}
          />
        ) : (
          genre.replaceAll('-', ' ') || 'all'
        )}{' '}
        games on{' '}
        {platforms.data || !platforms.isError ? (
          <Choice
            label="Platform"
            value={platform}
            options={platformOptions}
            isChosen={Boolean(platform)}
            onChange={(value) => setFilter('platform', value)}
          />
        ) : (
          (platform && 'your platform') || 'any platform'
        )}{' '}
        from{' '}
        <Choice
          label="Year"
          value={year}
          options={yearOptions}
          isChosen={Boolean(year)}
          after=","
          onChange={(value) => setFilter('year', value)}
        />{' '}
        <Choice
          label="Order"
          value={order.id}
          options={ORDERS.map(({ id, label }) => ({ value: id, label }))}
          isChosen={order.id !== ORDERS[0].id}
          after="."
          onChange={(value) => setFilter('order', value)}
        />
      </p>
      {hasFilters && (
        <button type="button" onClick={onClear} className="link mt-2 h-11">
          Start over
        </button>
      )}
      {missing && (
        <NotLoaded
          what={missing}
          onRetry={retry}
          isRetrying={genres.isFetching || platforms.isFetching}
          className="mt-4"
        />
      )}
    </div>
  );
}

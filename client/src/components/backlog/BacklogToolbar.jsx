import { STATUSES, STATUS_LABEL } from '../../lib/status.js';
import { SORT_OPTIONS } from '../../hooks/useBacklogFilters.js';
import { Icon } from '../ui/Icon.jsx';
import { StatusMark } from '../ui/StatusMark.jsx';

const BOX = 'h-11 rounded-[9px] border-[1.5px] border-control bg-surface-card';

function FilterButton({ active, count, children, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={[
        'flex h-11 shrink-0 items-center gap-[7px] rounded-[9px] px-3',
        'text-[15px] font-medium transition-colors',
        active
          ? 'bg-brand text-brand-ink'
          : 'text-content-muted hover:bg-surface-card hover:text-content',
      ].join(' ')}
    >
      {children}
      {count != null && (
        <span className={active ? '' : 'text-content-subtle'}> {count}</span>
      )}
    </button>
  );
}

function ViewButton({ name, label, active, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`flex w-10 items-center justify-center transition-colors ${
        active ? 'bg-edge text-content' : 'text-content-subtle hover:text-content'
      }`}
    >
      <Icon name={name} size={16} />
    </button>
  );
}

export function BacklogToolbar({ filters, summary, actions }) {
  const { activeStatus, search, sort, order, view } = filters;
  const direction = order === 'asc' ? 'Ascending' : 'Descending';

  return (
    <div
      className="mb-7 flex flex-col gap-2.5 md:mb-8 md:border-y
                 md:border-edge-subtle md:py-3 xl:flex-row xl:items-center
                 xl:justify-between"
    >
      <div
        role="group"
        aria-label="Filter by status"
        className="-mx-[18px] flex gap-1.5 overflow-x-auto px-[18px] py-[3px]
                   scrollbar-none md:mx-0 md:px-[3px]"
      >
        <FilterButton
          active={activeStatus === null}
          count={summary?.total}
          onClick={() => actions.setStatus(null)}
        >
          All
        </FilterButton>
        {STATUSES.map((status) => (
          <FilterButton
            key={status}
            active={activeStatus === status}
            count={summary && (summary.counts[status] ?? 0)}
            onClick={() => actions.setStatus(status)}
          >
            {activeStatus !== status && <StatusMark status={status} />}
            {STATUS_LABEL[status]}
          </FilterButton>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 sm:flex-nowrap">
        <label className="relative min-w-0 basis-full text-content-subtle sm:flex-1 xl:w-[204px]
                          xl:flex-none xl:basis-auto">
          <span className="absolute left-3 top-1/2 -translate-y-1/2">
            <Icon name="search" size={16} />
          </span>
          <input
            type="search"
            aria-label="Search your games"
            placeholder="Search your games"
            value={search}
            onChange={(event) => actions.setSearch(event.target.value)}
            className={`${BOX} w-full pl-9 pr-2 text-[15px] text-content`}
          />
        </label>
        <span className="relative flex-1 sm:flex-none">
          <select
            aria-label="Sort by"
            value={sort}
            onChange={(event) => actions.setSort(event.target.value)}
            className={`${BOX} w-full cursor-pointer appearance-none pl-3 pr-8 text-[15px]`}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
            <Icon name="chevron" size={15} />
          </span>
        </span>
        <button
          type="button"
          aria-label={`${direction}, change direction`}
          title={direction}
          onClick={actions.toggleOrder}
          className={`${BOX} flex w-11 shrink-0 items-center justify-center hover:border-content-muted`}
        >
          <Icon name={order === 'asc' ? 'up' : 'down'} size={16} />
        </button>
        <div className={`${BOX} flex shrink-0 overflow-hidden`}>
          <ViewButton
            name="grid"
            label="Grid view"
            active={view === 'grid'}
            onClick={() => actions.setView('grid')}
          />
          <ViewButton
            name="list"
            label="List view"
            active={view === 'list'}
            onClick={() => actions.setView('list')}
          />
        </div>
      </div>
    </div>
  );
}

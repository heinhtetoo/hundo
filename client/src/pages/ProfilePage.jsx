import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ProfileLibrary } from '../components/ProfileLibrary.jsx';
import ProfileSidebar from '../components/ProfileSidebar.jsx';

function useStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: async () => {
      const res = await apiFetch('/api/v1/stats');
      if (!res.ok) throw new Error('Failed to load stats');
      return res.json();
    },
  });
}

function useBacklog() {
  return useQuery({
    queryKey: ['backlog', { statuses: [], search: '', sort: 'created_at', order: 'desc' }],
    queryFn: async () => {
      const res = await apiFetch('/api/v1/backlog?sort=created_at&order=desc');
      if (!res.ok) throw new Error('Failed to load backlog');
      return res.json();
    },
  });
}

function tierLabel(rate) {
  if (rate >= 75) return 'COMPLETIONIST+';
  if (rate >= 40) return 'COMPLETIONIST';
  return 'COLLECTOR';
}

function Tile({ children, accent }) {
  return (
    <div
      className={[
        'px-3.5 py-1.5 rounded-full text-[13px] font-medium border',
        accent
          ? 'bg-surface-input border-edge text-content'
          : 'bg-surface-input border-edge text-[rgb(var(--muted))]',
      ].join(' ')}
    >
      {children}
    </div>
  );
}

function Count({ value, label, color }) {
  return (
    <div className="text-center">
      <div className={`text-[17px] font-bold leading-none ${color}`}>{value}</div>
      <div className="text-[10px] text-content-subtle mt-0.5">{label}</div>
    </div>
  );
}

export function ProfilePage() {
  const { user } = useAuth();

  const { data: statsData, isLoading, isError: isStatsError } = useStats();
  const { data: backlogData, isError: isBacklogError } = useBacklog();

  if (isLoading) return <p className="px-8 py-6 text-content-muted">Loading…</p>;
  if ((isStatsError && !statsData) || (isBacklogError && !backlogData)) {
    return (
      <p className="px-8 py-6 text-content-muted">
        Your profile can't be loaded right now.
      </p>
    );
  }
  const stats = statsData?.stats;
  if (!stats) return null;

  const counts = stats.statusCounts ?? {};
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const rate = stats.completionRate ?? 0;
  const topGenre = stats.genreDistribution?.[0]?.genre ?? '—';
  const genres = (stats.genreDistribution ?? []).slice(0, 4);
  const entries = backlogData?.entries ?? [];
  const playing = entries.filter((e) => e.status === 'playing');

  const email = user?.email ?? '';
  const handle = email.split('@')[0] || 'player';
  const displayName = handle.charAt(0).toUpperCase() + handle.slice(1);
  const initials = handle.slice(0, 2).toUpperCase();
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, {
        month: 'long',
        year: 'numeric',
      })
    : null;

  return (
    <div>
      <div className="lg:hidden relative px-4 py-5 border-b border-edge-subtle overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgb(var(--completed) / 0.06) 0%, transparent 100%)',
          }}
        />
        <div className="absolute inset-0 dot-grid pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-4">
            <div
              className="w-[72px] h-[72px] rounded-full p-1 shrink-0 shadow-[0_0_24px_rgb(var(--completed)_/_0.18)]"
              style={{
                background: `conic-gradient(rgb(var(--completed)) ${rate}%, rgb(var(--raised)) 0)`,
              }}
            >
              <div className="w-full h-full rounded-full bg-surface-raised flex items-center justify-center">
                <span className="text-xl font-bold text-content">{initials}</span>
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-[22px] font-bold tracking-[-0.025em] truncate mb-1">
                {displayName}
              </h1>
              <span className="inline-block text-[9px] font-semibold tracking-[0.05em] text-content bg-surface-input border border-[rgb(var(--completed)_/_0.26)] rounded-full px-2 py-0.5">
                {tierLabel(rate)}
              </span>
            </div>
            <div className="shrink-0 text-center">
              <div className="relative w-[54px] h-[54px] mx-auto">
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: `conic-gradient(rgb(var(--completed)) ${rate}%, rgb(var(--raised)) 0)`,
                  }}
                />
                <div className="absolute inset-[6px] rounded-full bg-surface flex items-center justify-center">
                  <span className="text-[13px] font-bold text-content leading-none">
                    {Math.round(rate)}%
                  </span>
                </div>
              </div>
              <span className="block text-[9px] font-medium uppercase tracking-[0.1em] text-content-subtle mt-1">
                complete
              </span>
            </div>
          </div>
          <div className="flex gap-1.5 overflow-x-auto scrollbar-none">
            <span className="shrink-0 rounded-full bg-surface-input border border-edge px-[11px] py-[5px] text-[12px] font-medium text-[rgb(var(--muted))] whitespace-nowrap">
              {total} games
            </span>
            <span className="shrink-0 rounded-full bg-surface-input border border-edge px-[11px] py-[5px] text-[12px] font-medium text-[rgb(var(--muted))] whitespace-nowrap">
              {stats.totalHours}h
            </span>
            <span className="shrink-0 rounded-full bg-surface-input border border-edge px-[11px] py-[5px] text-[12px] font-medium text-content whitespace-nowrap">
              ★ {stats.averageRating != null ? stats.averageRating : '—'}
            </span>
            <span className="shrink-0 rounded-full bg-surface-input border border-edge px-[11px] py-[5px] text-[12px] font-medium text-[rgb(var(--muted))] whitespace-nowrap">
              {topGenre} fan
            </span>
          </div>
        </div>
      </div>

      <div className="hidden lg:block relative px-4 md:px-8 lg:px-20 py-8 border-b border-edge-subtle overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgb(var(--completed) / 0.065) 0%, transparent 100%)',
          }}
        />
        <div className="absolute inset-0 dot-grid pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-8 md:gap-[52px]">
          <div
            className="w-[108px] h-[108px] rounded-full p-1 shrink-0 shadow-[0_0_36px_rgb(var(--completed)_/_0.2)]"
            style={{
              background: `conic-gradient(rgb(var(--completed)) ${rate}%, rgb(var(--line)) 0)`,
            }}
          >
            <div className="w-full h-full rounded-full bg-surface-raised flex items-center justify-center">
              <span className="text-[30px] font-bold text-content tracking-[-0.04em]">
                {initials}
              </span>
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-1.5">
              <h1 className="text-[34px] font-bold tracking-[-0.03em]">
                {displayName}
              </h1>
              <span className="text-[11px] font-semibold tracking-[0.05em] text-content bg-surface-input border border-[rgb(var(--completed)_/_0.28)] rounded-full px-2.5 py-1">
                {tierLabel(rate)}
              </span>
            </div>
            {memberSince && (
              <p className="text-sm text-content-muted mb-4">
                Member since {memberSince}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Tile>{total} games</Tile>
              <Tile>{stats.totalHours}h played</Tile>
              <Tile accent>
                ★ {stats.averageRating != null ? stats.averageRating : '—'} avg
              </Tile>
              <Tile>{topGenre} fan</Tile>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4 shrink-0">
            <div className="relative w-[122px] h-[122px]">
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: `conic-gradient(rgb(var(--completed)) ${rate}%, rgb(var(--raised)) 0)`,
                }}
              />
              <div className="absolute inset-[13px] rounded-full bg-surface flex flex-col items-center justify-center">
                <span className="text-[26px] font-bold text-content leading-none">
                  {Math.round(rate)}%
                </span>
                <span className="text-[9px] font-medium uppercase tracking-[0.1em] text-content-subtle mt-0.5">
                  complete
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3.5">
              <Count value={counts.completed ?? 0} label="Done" color="text-status-completed" />
              <div className="w-px h-6 bg-edge" />
              <Count value={counts.playing ?? 0} label="Playing" color="text-status-playing" />
              <div className="w-px h-6 bg-edge" />
              <Count value={counts.backlog ?? 0} label="Backlog" color="text-content-muted" />
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-8 lg:px-20 py-6 flex gap-7">
        <ProfileLibrary entries={entries} counts={counts} total={total} />

        <ProfileSidebar genres={genres} playing={playing} />
      </div>
    </div>
  );
}

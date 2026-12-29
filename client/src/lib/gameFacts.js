export function formatHours(entry) {
  return entry.hours_played == null ? null : `${Number(entry.hours_played)} h`;
}

export function formatRating(entry) {
  return entry.rating ? `${entry.rating}/10` : null;
}

export function describeGame(entry) {
  const genres = (entry.genres ?? []).slice(0, 2).map((genre) => genre.name);
  return [entry.release_year, genres.join(', ')].filter(Boolean).join(' · ');
}

export function describeProgress(entry) {
  return [formatRating(entry), formatHours(entry)].filter(Boolean).join(' · ');
}

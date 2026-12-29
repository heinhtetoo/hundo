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

function roundToTenth(number) {
  return Math.round(number * 10) / 10;
}

export function comparePlaytime(hours, average) {
  if (!(average > 0)) return null;
  if (!(hours > 0)) return `Most people play for ${average} h`;
  const difference = roundToTenth(Math.abs(hours - average));
  if (difference === 0) return `The same as the average of ${average} h`;
  const direction = hours > average ? 'more' : 'less';
  return `${difference} h ${direction} than the average of ${average} h`;
}

export function formatDate(isoDate) {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

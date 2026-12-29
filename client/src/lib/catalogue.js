export const CHARTS = [
  {
    slug: 'top-rated',
    title: 'Top rated',
    about: 'The best rated games with a Metacritic score of 70 or more.',
  },
  {
    slug: 'new-releases',
    title: 'New releases',
    about: 'Out in the last three months, newest first.',
  },
  {
    slug: 'popular',
    title: 'Popular now',
    about: 'The games most RAWG players have in their collections.',
  },
];

export const ORDERS = [
  { id: 'best', label: 'best rated first', sort: 'rating', order: 'desc' },
  { id: 'worst', label: 'lowest rated first', sort: 'rating', order: 'asc' },
  { id: 'newest', label: 'newest first', sort: 'released', order: 'desc' },
  { id: 'oldest', label: 'oldest first', sort: 'released', order: 'asc' },
  { id: 'popular', label: 'most popular first', sort: 'added', order: 'desc' },
  { id: 'unknown', label: 'least popular first', sort: 'added', order: 'asc' },
  { id: 'a-z', label: 'A to Z', sort: 'name', order: 'asc' },
  { id: 'z-a', label: 'Z to A', sort: 'name', order: 'desc' },
];

const YEARS_OFFERED = 30;

export function recentYears() {
  const thisYear = new Date().getFullYear();
  return Array.from({ length: YEARS_OFFERED }, (_, index) => thisYear - index);
}

export function describePlatforms(platforms = []) {
  if (platforms.length > 1) return `${platforms.length} platforms`;
  return platforms[0]?.name ?? null;
}

const PATHS = {
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm9 2-4-4',
  close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  down: 'M12 5v14m-5-5 5 5 5-5',
  up: 'M12 19V5m-5 5 5-5 5 5',
  left: 'M19 12H5m6-6-6 6 6 6',
  right: 'M5 12h14m-6-6 6 6-6 6',
  external: 'M8 16 17 7M9 7h8v8',
  chevron: 'm7 10 5 5 5-5',
  list: 'M4 6h16M4 12h16M4 18h16',
  grid: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z',
  stack: 'M4 15h16v5H4zM4 9.5h16v4H4zM6 4h13v4H6z',
  compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm3.5-12.5-2 5-5 2 2-5z',
  person:
    'M12 11.6A3.6 3.6 0 1 0 12 4.4a3.6 3.6 0 0 0 0 7.2zM4.5 20c.4-4 3.5-6.5 7.5-6.5s7.1 2.5 7.5 6.5',
};

export function Icon({ name, size = 18 }) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

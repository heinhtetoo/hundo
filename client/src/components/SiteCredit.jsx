// RAWG's terms ask for a link on every page that shows their data.
export function SiteCredit() {
  return (
    <footer className="page">
      <p className="border-t border-edge-subtle py-5 text-sm text-content-muted">
        Game data and images from{' '}
        <a href="https://rawg.io" className="link">
          RAWG
        </a>
      </p>
    </footer>
  );
}

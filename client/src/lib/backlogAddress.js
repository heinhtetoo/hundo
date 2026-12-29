// Remembers the backlog's search and filters, for links that lead back to it.
let lastSearch = '';

export function rememberBacklogSearch(search) {
  lastSearch = search;
}

export function backlogAddress() {
  return `/backlog${lastSearch}`;
}

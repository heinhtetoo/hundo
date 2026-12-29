import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { Letter } from './Letter.jsx';

function makeStats({ hours = 0, genres = [], ...rest } = {}, counts = {}) {
  return {
    statusCounts: counts,
    totalHours: hours,
    averageRating: null,
    longestGame: null,
    topGames: [],
    genreDistribution: genres.map(([genre, count]) => ({ genre, count })),
    ...rest,
  };
}

function game(id, title, more) {
  return { id, rawg_id: id * 10, title, status: 'completed', ...more };
}

function read(props) {
  const { container } = render(
    <MemoryRouter>
      <Letter since="March 2024" {...props} />
    </MemoryRouter>,
  );
  return [...container.querySelectorAll('p')].map((paragraph) =>
    paragraph.textContent.replace(/\s+/g, ' ').trim(),
  );
}

describe('Letter', () => {
  it.each([
    [{}, 'You joined in March 2024, and your pile is still empty. Add a few games and this page will tell you about them.'],
    [{ backlog: 1 }, 'Since March 2024 you’ve gathered 1 game. You haven’t started it yet.'],
    [{ playing: 1 }, 'Since March 2024 you’ve gathered 1 game. You’ve started it.'],
    [{ completed: 1 }, 'Since March 2024 you’ve gathered 1 game. You’ve finished it.'],
    [{ backlog: 2 }, 'Since March 2024 you’ve gathered 2 games. You haven’t started one yet, and 2 are waiting in the pile.'],
    [{ wishlist: 3 }, 'Since March 2024 you’ve gathered 3 games. You haven’t started one yet.'],
    [{ playing: 2 }, 'Since March 2024 you’ve gathered 2 games. You’ve started all of them.'],
    [{ playing: 2, backlog: 1 }, 'Since March 2024 you’ve gathered 3 games. You’ve started 2 of them, and 1 more is waiting in the pile.'],
    [{ completed: 1, backlog: 4 }, 'Since March 2024 you’ve gathered 5 games. You’ve finished the one you started, and 4 more are waiting in the pile.'],
    [{ completed: 3 }, 'Since March 2024 you’ve gathered 3 games. You’ve finished all 3 you started.'],
    [{ completed: 9, playing: 3, dropped: 3, backlog: 11, wishlist: 4 }, 'Since March 2024 you’ve gathered 30 games. You’ve finished 9 of the 15 you started, and 11 more are waiting in the pile.'],
  ])('describes the collection %j', (counts, expected) => {
    expect(read({ stats: makeStats({}, counts) })).toEqual([expected]);
  });

  it('mentions hours only once there are some', () => {
    const counts = { playing: 1 };

    const [one] = read({ stats: makeStats({ hours: 1 }, counts) });
    const [many] = read({ stats: makeStats({ hours: 1250.5 }, counts) });

    expect(one).toContain('gathered 1 game and played for 1 hour.');
    expect(many).toContain('gathered 1 game and played for 1,250.5 hours.');
  });

  it('works without the date you joined', () => {
    const [text] = read({ since: null, stats: makeStats({}, { backlog: 1 }) });

    expect(text).toMatch(/^You’ve gathered 1 game\./);
  });

  it('gives no average for a single rating', () => {
    const topGames = [game(1, 'Wren', { rating: 8 })];

    const [, text] = read({
      stats: makeStats({ topGames, averageRating: 8 }, { completed: 1 }),
    });

    expect(text).toBe('You gave Wren an 8.');
  });

  it('doesn’t name a game twice when it is both best and longest', () => {
    const wren = game(1, 'Wren', { rating: 9, hours_played: '40.0' });

    const [, text] = read({
      stats: makeStats(
        {
          topGames: [wren, game(2, 'Ko', { rating: 7 })],
          averageRating: 8,
          longestGame: { title: 'Wren', hours: 40 },
        },
        { completed: 2 },
      ),
    });

    expect(text).toBe(
      'You rate your games 8 on average. Wren got a 9, and you’ve spent the longest with it: 40 hours.',
    );
  });

  it('links the longest game when it is in the backlog', () => {
    const stats = makeStats(
      { longestGame: { title: 'Hollow Orbit', hours: 112 } },
      { playing: 1 },
    );

    const [, text] = read({
      stats,
      entries: [
        game(1, 'Hollow Orbit', { status: 'dropped', hours_played: '112.0' }),
      ],
    });

    expect(text).toBe(
      'You’ve spent the longest with Hollow Orbit: 112 hours.',
    );
    expect(screen.getByRole('link', { name: 'Hollow Orbit' })).toHaveAttribute(
      'href',
      '/games/10',
    );
  });

  it.each([
    [[['RPG', 1]], undefined],
    [[['RPG', 2], ['Indie', 2]], undefined],
    [[['RPG', 3], ['Indie', 2], ['Card', 2]], 'You pick RPG more than anything else.'],
    [[['RPG', 3], ['Indie', 3], ['Card', 2]], 'You pick RPG and Indie more than anything else.'],
  ])('names favourite genres only when they lead: %j', (genres, expected) => {
    expect(read({ stats: makeStats({ genres }, { backlog: 4 }) })[1]).toBe(
      expected,
    );
  });

  it.each([
    [1, 'Right now you’re playing A.'],
    [2, 'Right now you’re playing A and B.'],
    [4, 'Right now you’re playing A, B, C and D.'],
    [6, 'Right now you’re playing A, B, C and 3 more.'],
  ])('names what you’re playing: %i', (count, expected) => {
    const entries = [...'ABCDEF']
      .slice(0, count)
      .map((title, index) => game(index + 1, title, { status: 'playing' }));

    expect(read({ entries })).toEqual([expected]);
  });
});

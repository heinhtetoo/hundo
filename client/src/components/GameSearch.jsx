import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../lib/api.js';
import { GameCover } from './ui/GameCover.jsx';
import { Icon } from './ui/Icon.jsx';

const OPEN_EVENT = 'game-search:open';

export function openGameSearch(query = '') {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: { query } }));
}

function useGameSearch(query) {
  return useQuery({
    queryKey: ['gameSearch', query],
    queryFn: async () => {
      const res = await apiFetch(
        `/api/v1/games/search?q=${encodeURIComponent(query)}`,
      );
      if (!res.ok) return { games: [], failed: true };
      return res.json();
    },
    enabled: query.trim().length >= 2,
    staleTime: 60_000,
  });
}

function Result({ id, game, active, onSelect, onHover }) {
  const itemRef = useRef(null);
  useEffect(() => {
    if (active) itemRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [active]);

  return (
    <li
      ref={itemRef}
      id={id}
      role="option"
      aria-selected={active}
      onClick={() => onSelect(game)}
      onMouseMove={onHover}
      className={`flex cursor-pointer items-center gap-3 px-3 py-2 ${
        active ? 'bg-edge' : ''
      }`}
    >
      <span className="w-14 shrink-0">
        <GameCover
          entry={{ cover_image_url: game.background_image }}
          className="aspect-video rounded-[5px]"
        />
      </span>
      <span className="line-clamp-2 leading-snug">{game.name}</span>
    </li>
  );
}

export function GameSearch() {
  const [query, setQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [openOnPhone, setOpenOnPhone] = useState(false);
  const navigate = useNavigate();
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const listId = useId();

  const { data } = useGameSearch(query);
  const results = data?.games ?? [];
  const isOpen = showResults && results.length > 0;
  const foundNothing =
    showResults && data && !data.failed && results.length === 0;

  useEffect(() => {
    function onClickOutside(event) {
      if (!wrapperRef.current?.contains(event.target)) setShowResults(false);
    }
    function onOpenRequest(event) {
      setQuery(event.detail.query);
      setActiveIndex(-1);
      setShowResults(true);
      setOpenOnPhone(true);
    }
    document.addEventListener('mousedown', onClickOutside);
    window.addEventListener(OPEN_EVENT, onOpenRequest);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener(OPEN_EVENT, onOpenRequest);
    };
  }, []);

  useEffect(() => {
    if (openOnPhone) inputRef.current?.focus();
  }, [openOnPhone]);

  function close() {
    setShowResults(false);
    setOpenOnPhone(false);
  }

  function handleSelect(game) {
    setQuery('');
    setActiveIndex(-1);
    close();
    navigate(`/games/${game.id}`);
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      close();
    } else if (isOpen && event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % results.length);
    } else if (isOpen && event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => (index <= 0 ? results.length : index) - 1);
    } else if (isOpen && event.key === 'Enter' && results[activeIndex]) {
      event.preventDefault();
      handleSelect(results[activeIndex]);
    }
  }

  const panel =
    'absolute inset-x-0 top-full z-50 mt-1.5 rounded-[9px] border ' +
    'border-control bg-surface-card shadow-xl';

  return (
    <>
      <button
        type="button"
        aria-label="Search for a game"
        aria-expanded={openOnPhone}
        onClick={() => setOpenOnPhone(true)}
        className="ml-auto flex h-11 w-11 items-center justify-center md:hidden"
      >
        <Icon name="search" size={22} />
      </button>
      <div
        className={`items-center gap-1 md:static md:ml-auto md:flex md:w-[320px] md:p-0 ${
          openOnPhone
            ? 'absolute inset-0 z-10 flex bg-surface px-[18px]'
            : 'hidden'
        }`}
      >
        <div className="relative flex-1" ref={wrapperRef}>
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-content-subtle">
            <Icon name="search" />
          </span>
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-label="Search for a game to add"
            aria-autocomplete="list"
            aria-expanded={isOpen}
            aria-controls={listId}
            aria-activedescendant={
              isOpen && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
            }
            autoComplete="off"
            placeholder="Search for a game to add"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(-1);
              setShowResults(true);
            }}
            onFocus={() => setShowResults(true)}
            onKeyDown={handleKeyDown}
            className="h-11 w-full rounded-[9px] border-[1.5px] border-control
                       bg-surface-card pl-10 pr-3 text-[15px] text-content"
          />
          {isOpen && (
            <ul
              id={listId}
              role="listbox"
              aria-label="Games"
              className={`${panel} max-h-[60vh] overflow-y-auto py-1`}
            >
              {results.map((game, index) => (
                <Result
                  key={game.id}
                  id={`${listId}-${index}`}
                  game={game}
                  active={index === activeIndex}
                  onSelect={handleSelect}
                  onHover={() => setActiveIndex(index)}
                />
              ))}
            </ul>
          )}
          {foundNothing && (
            <p role="status" className={`${panel} px-4 py-3 text-content-muted`}>
              No games found for “{query.trim()}”
            </p>
          )}
        </div>
        <button
          type="button"
          aria-label="Close search"
          onClick={close}
          className="-mr-2.5 flex h-11 w-11 items-center justify-center md:hidden"
        >
          <Icon name="close" size={22} />
        </button>
      </div>
    </>
  );
}

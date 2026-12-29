import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import BacklogEntryForm from '../components/BacklogEntryForm.jsx';
import {
  EntryBrief,
  EntryCard,
  EntryNotLoaded,
  EntrySheet,
  LeaveQuestion,
} from '../components/game/EntryPanels.jsx';
import {
  AboutGame,
  GameArt,
  GameFacts,
  GameTitle,
} from '../components/game/GameInfo.jsx';
import {
  GameMissing,
  GameNotLoaded,
  GameSkeleton,
} from '../components/game/GameStates.jsx';
import { Screenshots } from '../components/game/Screenshots.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { Note } from '../components/ui/Note.jsx';
import { useEntryDraft } from '../hooks/useEntryDraft.js';
import { useEntryForm } from '../hooks/useEntryForm.js';
import {
  useAllEntries,
  useEntryMutations,
  useGame,
  useScreenshots,
} from '../hooks/useGame.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useUnsavedChanges } from '../hooks/useUnsavedChanges.js';
import { backlogAddress } from '../lib/backlogAddress.js';
import { toFormValues } from '../lib/entrySchema.js';

const NOT_SAVED = 'Your changes weren’t saved. Please try again.';
const NOT_REMOVED = 'The game wasn’t removed. Please try again.';

// A game you have: your entry leads, like a page in a journal.
function LogbookLayout({ game, screenshots, entry }) {
  return (
    <div className="flex flex-col gap-7 lg:block">
      <div className="contents lg:grid lg:grid-cols-[1fr_440px] lg:gap-[60px]">
        <div className="order-1 min-w-0 space-y-5 md:space-y-[26px] lg:order-none">
          <GameTitle game={game} />
          {entry}
        </div>
        <aside className="contents lg:block lg:space-y-7">
          <div className="order-2">
            <GameArt game={game} />
          </div>
          <div className="order-4">
            <GameFacts game={game} />
          </div>
        </aside>
      </div>
      <div className="contents gap-[60px] lg:mt-12 lg:grid lg:grid-cols-2">
        <div className="order-3 empty:hidden">
          <AboutGame description={game.description_raw} />
        </div>
        <div className="order-5 empty:hidden">
          <Screenshots screenshots={screenshots} />
        </div>
      </div>
    </div>
  );
}

// A game you don't have yet: read about it first, with the form alongside.
function DiscoveryLayout({ game, screenshots, entry }) {
  return (
    <div className="flex flex-col gap-7 md:grid md:grid-cols-[1fr_388px] lg:grid-cols-[1fr_440px] lg:gap-[60px]">
      <div className="contents min-w-0 md:block md:space-y-10">
        <div className="order-1">
          <GameTitle game={game} />
        </div>
        <div className="order-4 empty:hidden">
          <AboutGame description={game.description_raw} />
        </div>
        <div className="order-6 empty:hidden">
          <Screenshots screenshots={screenshots} />
        </div>
        <div className="order-5">
          <GameFacts game={game} inColumns />
        </div>
      </div>
      <aside className="contents md:block md:space-y-6">
        <div className="order-3">
          <GameArt game={game} />
        </div>
        <div className="order-2">{entry}</div>
      </aside>
    </div>
  );
}

function EntryNote({ isPaused, isRemoving, isRestored }) {
  if (isPaused) {
    return (
      <Note>
        <b className="font-semibold text-content">You’re offline.</b> Hundo will{' '}
        {isRemoving ? 'remove' : 'save'} this when you’re back, as long as this
        page stays open.
      </Note>
    );
  }
  if (isRestored) {
    return (
      <Note>
        <b className="font-semibold text-content">
          This is what you were writing when your session ended.
        </b>{' '}
        It isn’t saved yet.
      </Note>
    );
  }
  return null;
}

function GameWithEntry({ game, screenshots, entry }) {
  const isWide = useMediaQuery('(min-width: 768px)');
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const form = useEntryForm(entry);
  const isRestored = useEntryDraft(form, game.id);
  const unsaved = useUnsavedChanges(form.formState.isDirty);
  const { save, remove } = useEntryMutations(game, entry);

  async function handleSave(values) {
    try {
      await save.mutateAsync(values);
      form.reset(form.getValues());
      setIsSheetOpen(false);
    } catch (error) {
      const isDuplicate = error.code === 'ALREADY_IN_BACKLOG';
      form.setError('root', {
        message: isDuplicate
          ? 'This game is already in your backlog. Reload the page to see it.'
          : NOT_SAVED,
      });
    }
  }

  function handleRemove() {
    form.reset(toFormValues(entry));
    remove.mutate(undefined, {
      onError: () => form.setError('root', { message: NOT_REMOVED }),
    });
  }

  function closeSheet() {
    const close = () => {
      form.reset(toFormValues(entry));
      setIsSheetOpen(false);
    };
    if (form.formState.isDirty) unsaved.ask(close);
    else close();
  }

  // On phones the form is in a sheet, so open it when something waits there.
  useEffect(() => {
    if (isRestored && !isWide) setIsSheetOpen(true);
  }, [isRestored, isWide]);

  const isPaused = save.isPaused || remove.isPaused;
  const title = entry ? 'Your entry' : 'Add to your backlog';
  const isInSheet = isSheetOpen || !isWide;
  const fields = (
    <BacklogEntryForm
      form={form}
      entry={entry}
      gameName={game.name}
      avgPlaytime={game.playtime}
      onSave={handleSave}
      onRemove={handleRemove}
      isRemoving={remove.isPending}
      note={
        <EntryNote
          isPaused={isPaused}
          isRemoving={remove.isPaused}
          isRestored={isRestored}
        />
      }
      variant={entry && !isInSheet ? 'log' : 'compact'}
    />
  );
  const Layout = entry ? LogbookLayout : DiscoveryLayout;

  return (
    <>
      <Layout
        game={game}
        screenshots={screenshots}
        entry={
          isInSheet ? (
            <EntryBrief entry={entry} onOpen={() => setIsSheetOpen(true)} />
          ) : (
            <EntryCard title={title} wide={Boolean(entry)}>
              {fields}
            </EntryCard>
          )
        }
      />
      {isSheetOpen && (
        <EntrySheet title={title} gameName={game.name} onClose={closeSheet}>
          {fields}
        </EntrySheet>
      )}
      {unsaved.isAsking && (
        <LeaveQuestion
          gameName={game.name}
          onStay={unsaved.stay}
          onLeave={unsaved.leave}
        />
      )}
    </>
  );
}

function GameContent({ rawgId }) {
  const gameQuery = useGame(rawgId);
  const entriesQuery = useAllEntries();
  const { data: screenshots = [] } = useScreenshots(rawgId);
  usePageTitle(gameQuery.data?.game?.name);
  const game = gameQuery.data?.game;

  if (gameQuery.isError && !game) {
    if (gameQuery.error.status === 404) return <GameMissing />;
    return (
      <GameNotLoaded
        error={gameQuery.error}
        onRetry={gameQuery.refetch}
        isRetrying={gameQuery.isFetching}
      />
    );
  }
  const isFirstTry = entriesQuery.isLoading && entriesQuery.failureCount === 0;
  if (!game || isFirstTry) return <GameSkeleton />;

  if (!entriesQuery.data) {
    return (
      <DiscoveryLayout
        game={game}
        screenshots={screenshots}
        entry={
          <EntryNotLoaded
            isLoading={entriesQuery.isLoading}
            isRetrying={entriesQuery.isFetching}
            onRetry={entriesQuery.refetch}
          />
        }
      />
    );
  }

  const entry = entriesQuery.data.find((item) => item.rawg_id === game.id);
  return (
    <GameWithEntry
      key={`${game.id}-${entry?.id ?? 'new'}`}
      game={game}
      screenshots={screenshots}
      entry={entry}
    />
  );
}

export function GameDetailPage() {
  const { id } = useParams();
  return (
    <div className="page pb-10">
      <Link
        to={backlogAddress()}
        className="mb-1 mt-2.5 inline-flex h-11 items-center gap-2 font-medium text-content-muted hover:text-content md:mb-1.5 md:mt-4"
      >
        <Icon name="left" size={17} />
        Backlog
      </Link>
      <GameContent rawgId={id} />
    </div>
  );
}

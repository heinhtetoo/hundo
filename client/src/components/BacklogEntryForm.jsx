import { useState } from 'react';
import { NOT_A_NUMBER } from '../lib/entrySchema.js';
import { FieldError } from './game/FieldError.jsx';
import { HoursField } from './game/HoursField.jsx';
import { NotesField } from './game/NotesField.jsx';
import { StatusPicker } from './game/StatusPicker.jsx';
import Button from './ui/Button.jsx';
import RatingBar from './ui/RatingBar.jsx';

function RemoveQuestion({ name, isRemoving, onRemove, onKeep }) {
  return (
    <div role="group" aria-label="Remove" className="rounded-[9px] bg-surface-input p-4">
      <p>
        Remove {name} from your backlog? Your rating, hours and notes go with
        it.
      </p>
      <div className="mt-3 flex gap-2.5">
        <Button variant="danger" onClick={onRemove} disabled={isRemoving}>
          Remove
        </Button>
        <Button variant="outline" onClick={onKeep} autoFocus>
          Keep it
        </Button>
      </div>
    </div>
  );
}

export default function BacklogEntryForm({
  form,
  entry,
  gameName = 'this game',
  avgPlaytime,
  onSave,
  onRemove,
  isRemoving = false,
  note,
  variant = 'compact',
}) {
  const [confirming, setConfirming] = useState(false);
  const { register, handleSubmit, watch, setValue, setError, formState } = form;
  const { errors, isSubmitting } = formState;
  const isLog = variant === 'log';

  function choose(name) {
    return (value) =>
      setValue(name, value, { shouldDirty: true, shouldValidate: true });
  }

  // Browsers report letters in a number field as an empty value, which would
  // otherwise be saved as "no hours".
  function handleFormSubmit(event) {
    if (event.currentTarget.elements.hoursPlayed.validity.badInput) {
      event.preventDefault();
      setError('hoursPlayed', { message: NOT_A_NUMBER });
      return;
    }
    handleSubmit(onSave)(event);
  }

  return (
    <form
      noValidate
      onSubmit={handleFormSubmit}
      className={isLog ? 'space-y-6' : 'space-y-5'}
    >
      <div>
        {!isLog && <p className="mb-2 font-semibold">Status</p>}
        <StatusPicker
          value={watch('status')}
          onChange={choose('status')}
          inRow={isLog}
        />
      </div>

      <div
        className={
          isLog ? 'grid gap-6 md:grid-cols-[352px_1fr] md:gap-8' : 'space-y-5'
        }
      >
        <RatingBar
          label="Rating"
          value={watch('rating')}
          onChange={choose('rating')}
          large={isLog}
        />
        <HoursField
          field={register('hoursPlayed')}
          value={watch('hoursPlayed')}
          average={avgPlaytime}
          error={errors.hoursPlayed}
          large={isLog}
        />
      </div>

      <NotesField
        field={register('notes')}
        value={watch('notes') ?? ''}
        error={errors.notes}
        ruled={isLog}
      />

      <FieldError id="entry-error">{errors.root?.message}</FieldError>
      <div role="status" className="[&>*]:mb-0 empty:hidden">
        {note}
      </div>

      {confirming ? (
        <RemoveQuestion
          name={gameName}
          isRemoving={isRemoving}
          onRemove={onRemove}
          onKeep={() => setConfirming(false)}
        />
      ) : (
        <div className="flex gap-2.5">
          <Button type="submit" disabled={isSubmitting} className="h-[46px] flex-1">
            {entry ? 'Save changes' : 'Add to backlog'}
          </Button>
          {entry && (
            <Button
              variant="outline"
              className="h-[46px]"
              onClick={() => setConfirming(true)}
            >
              Remove
            </Button>
          )}
        </div>
      )}
    </form>
  );
}

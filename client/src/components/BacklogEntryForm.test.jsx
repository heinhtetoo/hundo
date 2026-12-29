import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { useEntryForm } from '../hooks/useEntryForm.js';
import BacklogEntryForm from './BacklogEntryForm.jsx';

const baseEntry = {
  status: 'playing',
  rating: 6,
  hours_played: 4,
  notes: 'On chapter three.',
};

function EntryForm(props) {
  const form = useEntryForm(props.entry);
  return <BacklogEntryForm form={form} {...props} />;
}

function submitButton() {
  return screen.getByRole('button', { name: /add to backlog|save changes/i });
}

describe('BacklogEntryForm', () => {
  it('submits null rating and null hoursPlayed when both are left empty', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<EntryForm onSave={onSave} />);

    await user.click(submitButton());

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ rating: null, hoursPlayed: null }),
      expect.anything(),
    );
  });

  it('rejects notes over 2000 characters and never calls onSave', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<EntryForm onSave={onSave} />);

    const notes = screen.getByLabelText('Notes');
    await user.click(notes);
    await user.paste('a'.repeat(2001));
    await user.click(submitButton());

    expect(
      await screen.findByText(
        'Notes can be up to 2,000 characters. Take out 1 to save.',
      ),
    ).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('rejects negative hours and never calls onSave', async () => {
    const onSave = vi.fn();
    const { container } = render(<EntryForm onSave={onSave} />);

    const hours = screen.getByLabelText('Hours played');
    fireEvent.change(hours, { target: { value: '-5' } });
    fireEvent.submit(container.querySelector('form'));

    expect(
      await screen.findByText("Hours can’t be below 0."),
    ).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('submits the status selected via the status buttons', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<EntryForm onSave={onSave} />);

    await user.click(screen.getByRole('button', { name: 'Completed' }));
    await user.click(submitButton());

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'completed' }),
      expect.anything(),
    );
  });

  it('shows a confirmation instead of removing on the first Remove click', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(
      <EntryForm entry={baseEntry} onSave={vi.fn()} onRemove={onRemove} />,
    );

    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(screen.getByText(/^Remove this game from your backlog\?/)).toBeInTheDocument();
    expect(onRemove).not.toHaveBeenCalled();
  });

  it('calls onRemove once when the confirmation is accepted', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(
      <EntryForm entry={baseEntry} onSave={vi.fn()} onRemove={onRemove} />,
    );

    await user.click(screen.getByRole('button', { name: 'Remove' }));
    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('cancels the confirmation without calling onRemove', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(
      <EntryForm entry={baseEntry} onSave={vi.fn()} onRemove={onRemove} />,
    );

    await user.click(screen.getByRole('button', { name: 'Remove' }));
    await user.click(screen.getByRole('button', { name: 'Keep it' }));

    expect(onRemove).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove' })).toBeInTheDocument();
  });

  it('labels the form for creation with no entry and for editing with one', () => {
    const { rerender } = render(<EntryForm onSave={vi.fn()} />);

    expect(
      screen.getByRole('button', { name: 'Add to backlog' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Remove' }),
    ).not.toBeInTheDocument();

    rerender(<EntryForm entry={baseEntry} onSave={vi.fn()} onRemove={vi.fn()} />);

    expect(
      screen.getByRole('button', { name: 'Save changes' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove' })).toBeInTheDocument();
  });

  it('resets its fields when rerendered with a different entry', () => {
    const otherEntry = {
      status: 'completed',
      rating: 9,
      hours_played: 20,
      notes: 'Finished it.',
    };
    const { rerender } = render(
      <EntryForm entry={baseEntry} onSave={vi.fn()} onRemove={vi.fn()} />,
    );

    rerender(
      <EntryForm entry={otherEntry} onSave={vi.fn()} onRemove={vi.fn()} />,
    );

    expect(screen.getByLabelText('Hours played')).toHaveValue(20);
    expect(screen.getByLabelText('Notes')).toHaveValue(
      'Finished it.',
    );
    expect(screen.getByText('9')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Completed' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows the hours-vs-average delta once an average exists', async () => {
    const user = userEvent.setup();
    render(<EntryForm onSave={vi.fn()} avgPlaytime={10} />);

    await user.type(screen.getByLabelText('Hours played'), '12');

    expect(await screen.findByText('2 h more than the average of 10 h')).toBeInTheDocument();
  });

  it('renders no average line when avgPlaytime is 0', () => {
    render(<EntryForm onSave={vi.fn()} avgPlaytime={0} />);

    expect(screen.queryByText(/average|Most people/)).not.toBeInTheDocument();
  });

  it.each([
    ['1e9', "That’s more hours than Hundo can keep."],
    ['12.3', 'Use whole or half hours, like 12 or 12.5.'],
  ])('explains why %s hours cannot be saved', async (hours, message) => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<EntryForm onSave={onSave} />);

    fireEvent.change(screen.getByLabelText('Hours played'), {
      target: { value: hours },
    });
    await user.click(submitButton());

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('keeps unsaved changes when a newer copy of the entry arrives', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <EntryForm entry={baseEntry} onSave={vi.fn()} onRemove={vi.fn()} />,
    );
    await user.type(screen.getByLabelText('Notes'), ' And four.');

    rerender(
      <EntryForm
        entry={{ ...baseEntry, rating: 7 }}
        onSave={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    expect(screen.getByLabelText('Notes')).toHaveValue(
      'On chapter three. And four.',
    );
  });
});

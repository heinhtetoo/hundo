import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import RatingBar, { RatingDots } from './RatingBar.jsx';

describe('RatingBar', () => {
  it('shows a rating that cannot be changed without any buttons', () => {
    render(<RatingDots value={5} />);

    expect(
      screen.getByRole('img', { name: 'Rated 5 out of 10' }),
    ).toBeInTheDocument();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('calls onChange with the clicked segment value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<RatingBar value="" onChange={onChange} label="Rating" />);

    await user.click(screen.getByRole('button', { name: 'Rate 7 out of 10' }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith(7);
  });

  it('shows the current value out of 10 in the header', () => {
    render(<RatingBar value={7} onChange={vi.fn()} label="Rating" />);

    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText('/10')).toBeInTheDocument();
  });

  it('says so in the header when nothing is rated', () => {
    render(<RatingBar value="" onChange={vi.fn()} label="Rating" />);

    expect(screen.getByText('Not rated')).toBeInTheDocument();
  });

  it('renders no Clear control when nothing is rated yet', () => {
    render(<RatingBar value="" onChange={vi.fn()} label="Rating" />);

    expect(screen.queryByText('Clear')).not.toBeInTheDocument();
  });

  it('calls onChange with an empty string when Clear is clicked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<RatingBar value={7} onChange={onChange} label="Rating" />);

    await user.click(screen.getByText('Clear'));

    expect(onChange).toHaveBeenCalledExactlyOnceWith('');
  });
});

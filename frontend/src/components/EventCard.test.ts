import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import EventCard from './EventCard';
import type { EventItem } from '../types';

const dayMs = 24 * 60 * 60 * 1000;

const upcoming: EventItem = {
  id: '1',
  eventCode: 'EVT-1',
  name: 'Rock Night',
  venue: 'Jammu Arena',
  category: 'concert',
  dateTime: new Date(Date.now() + dayMs).toISOString(),
  ticketPrice: 500,
  seatsAvailable: 20,
};

describe('EventCard', () => {
  it('shows the event details and an enabled Book button', () => {
    render(<EventCard event={upcoming} onBook={vi.fn()} />);

    expect(screen.getByText('Rock Night')).toBeInTheDocument();
    expect(screen.getByText(/jammu arena/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /book tickets/i })).toBeEnabled();
  });

  it('disables the button and says Sold out when no seats remain', () => {
    render(<EventCard event={{ ...upcoming, seatsAvailable: 0 }} onBook={vi.fn()} />);

    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('disables the button once the event has started', () => {
    const past = new Date(Date.now() - dayMs).toISOString();
    render(<EventCard event={{ ...upcoming, dateTime: past }} onBook={vi.fn()} />);

    expect(screen.getByRole('button', { name: /already started/i })).toBeDisabled();
  });

  it('calls onBook with the event when the button is clicked', async () => {
    const onBook = vi.fn();
    render(<EventCard event={upcoming} onBook={onBook} />);

    await userEvent.click(screen.getByRole('button', { name: /book tickets/i }));

    expect(onBook).toHaveBeenCalledWith(upcoming);
  });
});
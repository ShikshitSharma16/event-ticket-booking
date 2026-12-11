import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import BookingCard from './BookingCard';
import type { Booking } from '../types';

const dayMs = 24 * 60 * 60 * 1000;

const confirmed: Booking = {
  id: 'b1',
  tickets: 2,
  totalPrice: 1000,
  bookedAt: new Date().toISOString(),
  status: 'confirmed',
  event: {
    id: 'e1',
    eventCode: 'EVT-1',
    name: 'Rock Night',
    venue: 'Jammu Arena',
    category: 'concert',
    dateTime: new Date(Date.now() + dayMs).toISOString(),
    ticketPrice: 500,
    seatsAvailable: 10,
  },
};

describe('BookingCard', () => {
  it('shows the booking details and a Cancel button for an upcoming confirmed booking', () => {
    render(<BookingCard booking={confirmed} onCancel={vi.fn()} />);

    expect(screen.getByText('Rock Night')).toBeInTheDocument();
    expect(screen.getByText(/2 tickets/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel booking/i })).toBeEnabled();
  });

  it('hides the Cancel button for a cancelled booking', () => {
    render(<BookingCard booking={{ ...confirmed, status: 'cancelled' }} onCancel={vi.fn()} />);

    expect(screen.getByText(/cancelled/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
  });

  it('hides the Cancel button once the event has started', () => {
    const started = { ...confirmed.event!, dateTime: new Date(Date.now() - dayMs).toISOString() };
    render(<BookingCard booking={{ ...confirmed, event: started }} onCancel={vi.fn()} />);

    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
  });

  it('calls onCancel with the booking when Cancel is clicked', async () => {
    const onCancel = vi.fn();
    render(<BookingCard booking={confirmed} onCancel={onCancel} />);

    await userEvent.click(screen.getByRole('button', { name: /cancel booking/i }));

    expect(onCancel).toHaveBeenCalledWith(confirmed);
  });
});
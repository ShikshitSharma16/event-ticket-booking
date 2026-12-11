import { useState } from 'react';
import { eventsApi } from '../api/endpoints';
import type { EventItem } from '../types';
import { formatDateTime, formatPrice } from '../utils/format';
import Modal from './Modal';
import { inputClass, primaryButton, secondaryButton } from './styles';

interface Props {
  event: EventItem;
  onClose: () => void;
  onBooked: (message: string) => void;
}

export default function BookTicketsModal({ event, onClose, onBooked }: Props) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const max = event.seatsAvailable;
  const valid = Number.isInteger(tickets) && tickets >= 1 && tickets <= max;

  async function confirm() {
    setError('');
    setSubmitting(true);
    try {
      await eventsApi.book(event.id, tickets);
      onBooked(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''} for ${event.name} 🎉`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal title={`Book: ${event.name}`} onClose={onClose}>
      <p className="text-sm text-slate-500">📍 {event.venue}</p>
      <p className="mb-4 text-sm text-slate-500">🗓️ {formatDateTime(event.dateTime)}</p>

      <label className="mb-1 block text-sm font-medium text-slate-700">Number of tickets (max {max})</label>
      <div className="flex items-center gap-2">
        <button className={secondaryButton} onClick={() => setTickets((t) => Math.max(1, t - 1))} aria-label="Fewer tickets">−</button>
        <input
          className={`${inputClass} text-center`}
          type="number"
          min={1}
          max={max}
          step={1}
          value={tickets}
          onChange={(e) => setTickets(Number(e.target.value))}
        />
        <button className={secondaryButton} onClick={() => setTickets((t) => Math.min(max, t + 1))} aria-label="More tickets">+</button>
      </div>
      {!valid && <p className="mt-2 text-sm text-rose-600">Choose a whole number between 1 and {max}.</p>}

      <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
        <span className="text-slate-600">Total</span>
        <span className="text-xl font-extrabold text-slate-900">{formatPrice(valid ? tickets * event.ticketPrice : 0)}</span>
      </div>

      {error && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

      <div className="mt-5 flex justify-end gap-2">
        <button className={secondaryButton} onClick={onClose}>Cancel</button>
        <button className={primaryButton} disabled={!valid || submitting} onClick={confirm}>
          {submitting ? 'Booking…' : 'Confirm booking'}
        </button>
      </div>
    </Modal>
  );
}
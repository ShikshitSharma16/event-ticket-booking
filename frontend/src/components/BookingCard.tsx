import type { Booking } from '../types';
import { canCancelBooking } from '../utils/eventStatus';
import { formatDateTime, formatPrice } from '../utils/format';
import { dangerButton } from './styles';

interface Props {
  booking: Booking;
  onCancel: (booking: Booking) => void;
  cancelling?: boolean;
}

export default function BookingCard({ booking, onCancel, cancelling = false }: Props) {
  const { event } = booking;
  const isCancelled = booking.status === 'cancelled';

  return (
    <article className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 ${isCancelled ? 'opacity-70' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">{event?.name ?? 'Event no longer available'}</h3>
          {event && (
            <>
              <p className="text-sm text-slate-500">📍 {event.venue}</p>
              <p className="text-sm text-slate-500">🗓️ {formatDateTime(event.dateTime)}</p>
            </>
          )}
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
            isCancelled ? 'bg-slate-100 text-slate-600' : 'bg-emerald-100 text-emerald-700'
          }`}
        >
          {booking.status}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div className="text-sm text-slate-600">
          <p>
            {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''} ·{' '}
            <span className="font-semibold text-slate-900">{formatPrice(booking.totalPrice)}</span>
          </p>
          <p className="text-xs text-slate-400">Booked {formatDateTime(booking.bookedAt)}</p>
        </div>
        {canCancelBooking(booking) && (
          <button className={dangerButton} disabled={cancelling} onClick={() => onCancel(booking)}>
            {cancelling ? 'Cancelling…' : 'Cancel booking'}
          </button>
        )}
      </div>
    </article>
  );
}
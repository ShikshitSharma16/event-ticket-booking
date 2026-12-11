import type { EventCategory, EventItem } from '../types';
import { getBookingAvailability } from '../utils/eventStatus';
import { formatDateTime, formatPrice } from '../utils/format';
import { primaryButton } from './styles';

const CATEGORY_STYLES: Record<EventCategory, { badge: string; icon: string }> = {
  concert: { badge: 'bg-fuchsia-100 text-fuchsia-700', icon: '🎵' },
  conference: { badge: 'bg-sky-100 text-sky-700', icon: '🎤' },
  sports: { badge: 'bg-emerald-100 text-emerald-700', icon: '🏏' },
  theatre: { badge: 'bg-amber-100 text-amber-700', icon: '🎭' },
};

const BUTTON_LABELS = {
  available: 'Book tickets',
  'sold-out': 'Sold out',
  started: 'Already started',
} as const;

export default function EventCard({ event, onBook }: { event: EventItem; onBook: (event: EventItem) => void }) {
  const availability = getBookingAvailability(event);
  const style = CATEGORY_STYLES[event.category];
  const lowSeats = availability === 'available' && event.seatsAvailable <= 20;

  return (
    <article className="flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between">
        <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${style.badge}`}>
          {style.icon} {event.category}
        </span>
        <span className="text-xs text-slate-400">{event.eventCode}</span>
      </div>

      <h3 className="mt-3 text-lg font-bold text-slate-900">{event.name}</h3>
      <p className="mt-1 text-sm text-slate-500">📍 {event.venue}</p>
      <p className="text-sm text-slate-500">🗓️ {formatDateTime(event.dateTime)}</p>

      <div className="mt-4 flex items-end justify-between">
        <span className="text-xl font-extrabold text-indigo-600">{formatPrice(event.ticketPrice)}</span>
        <span className={`text-sm ${lowSeats ? 'font-semibold text-rose-600' : 'text-slate-500'}`}>
          {event.seatsAvailable} seats left
        </span>
      </div>

      <button
        className={`${primaryButton} mt-4 w-full`}
        disabled={availability !== 'available'}
        onClick={() => onBook(event)}
      >
        {BUTTON_LABELS[availability]}
      </button>
    </article>
  );
}
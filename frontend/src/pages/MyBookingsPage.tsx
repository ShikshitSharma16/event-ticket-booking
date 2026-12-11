import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingsApi } from '../api/endpoints';
import BookingCard from '../components/BookingCard';
import type { Booking } from '../types';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setBookings(await bookingsApi.mine());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load bookings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  async function handleCancel(booking: Booking) {
    if (!window.confirm(`Cancel ${booking.tickets} ticket(s) for ${booking.event?.name ?? 'this event'}?`)) return;
    setCancellingId(booking.id);
    setError('');
    try {
      await bookingsApi.cancel(booking.id);
      setNotice('Booking cancelled. The tickets were returned to the event.');
      await loadBookings();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not cancel booking');
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">My Bookings</h1>

      {notice && (
        <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 text-emerald-800">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} aria-label="Dismiss">✕</button>
        </div>
      )}
      {error && <p className="rounded-lg bg-rose-50 px-4 py-3 text-rose-700">{error}</p>}

      {loading ? (
        <p className="py-12 text-center text-slate-500">Loading your bookings…</p>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 py-16 text-center text-slate-500">
          You haven't booked anything yet.{' '}
          <Link to="/" className="font-semibold text-indigo-600">Browse events</Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={handleCancel}
              cancelling={cancellingId === booking.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
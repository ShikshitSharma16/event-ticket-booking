import { useCallback, useEffect, useState } from 'react';
import { eventsApi } from '../api/endpoints';
import BookTicketsModal from '../components/BookTicketsModal';
import EventCard from '../components/EventCard';
import SearchFilters from '../components/SearchFilters';
import type { EventFilters, EventItem } from '../types';

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<EventFilters | null>(null); // null = show upcoming events
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<EventItem | null>(null);
  const [notice, setNotice] = useState('');

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setEvents(filters ? await eventsApi.search(filters) : await eventsApi.list());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load events');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  function handleBooked(message: string) {
    setSelected(null);
    setNotice(message);
    loadEvents(); // refresh seat counts
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 p-8 text-white shadow-lg">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Discover your next experience</h1>
        <p className="mt-2 max-w-xl text-indigo-100">Concerts, conferences, sports and theatre. Find an event and book in seconds.</p>
      </section>

      <SearchFilters onSearch={setFilters} onReset={() => setFilters(null)} />

      {notice && (
        <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 text-emerald-800">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} aria-label="Dismiss">✕</button>
        </div>
      )}

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">{filters ? 'Search results' : 'Upcoming events'}</h2>
        {!loading && <span className="text-sm text-slate-500">{events.length} found</span>}
      </div>

      {error && <p className="rounded-lg bg-rose-50 px-4 py-3 text-rose-700">{error}</p>}

      {loading ? (
        <p className="py-12 text-center text-slate-500">Loading events…</p>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 py-16 text-center text-slate-500">
          No events found. Try different filters.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBook={setSelected} />
          ))}
        </div>
      )}

      {selected && <BookTicketsModal event={selected} onClose={() => setSelected(null)} onBooked={handleBooked} />}
    </div>
  );
}
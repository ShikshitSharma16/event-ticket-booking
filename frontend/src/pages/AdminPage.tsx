import { useCallback, useEffect, useState } from 'react';
import { eventsApi } from '../api/endpoints';
import AddSeatsModal from '../components/AddSeatsModal';
import EventFormModal from '../components/EventFormModal';
import { primaryButton } from '../components/styles';
import type { EventItem } from '../types';
import { formatDateTime, formatPrice } from '../utils/format';

type Dialog = { kind: 'create' } | { kind: 'edit'; event: EventItem } | { kind: 'seats'; event: EventItem } | null;

export default function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [dialog, setDialog] = useState<Dialog>(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setEvents(await eventsApi.search({})); // no filters = every event, including past ones
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  function handleSaved(message: string) {
    setDialog(null);
    setNotice(message);
    loadEvents();
  }

  async function handleDelete(event: EventItem) {
    if (!window.confirm(`Delete "${event.name}"? This cannot be undone.`)) return;
    setError('');
    try {
      await eventsApi.remove(event.id);
      setNotice(`Deleted "${event.name}"`);
      loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete event');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Manage events</h1>
          <p className="text-slate-500">Create, edit, delete events and add seats.</p>
        </div>
        <button className={primaryButton} onClick={() => setDialog({ kind: 'create' })}>+ New event</button>
      </div>

      {notice && (
        <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 text-emerald-800">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} aria-label="Dismiss">✕</button>
        </div>
      )}
      {error && <p className="rounded-lg bg-rose-50 px-4 py-3 text-rose-700">{error}</p>}

      {loading ? (
        <p className="py-12 text-center text-slate-500">Loading events…</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((event) => (
                <tr key={event.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{event.eventCode}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{event.name}</p>
                    <p className="text-xs capitalize text-slate-500">{event.category} · {event.venue}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{formatDateTime(event.dateTime)}</td>
                  <td className="px-4 py-3 text-slate-600">{formatPrice(event.ticketPrice)}</td>
                  <td className="px-4 py-3 text-slate-600">{event.seatsAvailable}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button className="rounded-lg px-3 py-1.5 font-medium text-indigo-600 hover:bg-indigo-50" onClick={() => setDialog({ kind: 'edit', event })}>Edit</button>
                      <button className="rounded-lg px-3 py-1.5 font-medium text-emerald-600 hover:bg-emerald-50" onClick={() => setDialog({ kind: 'seats', event })}>Add seats</button>
                      <button className="rounded-lg px-3 py-1.5 font-medium text-rose-600 hover:bg-rose-50" onClick={() => handleDelete(event)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {events.length === 0 && <p className="py-10 text-center text-slate-500">No events yet. Create the first one.</p>}
        </div>
      )}

      {dialog?.kind === 'create' && <EventFormModal onClose={() => setDialog(null)} onSaved={handleSaved} />}
      {dialog?.kind === 'edit' && <EventFormModal event={dialog.event} onClose={() => setDialog(null)} onSaved={handleSaved} />}
      {dialog?.kind === 'seats' && <AddSeatsModal event={dialog.event} onClose={() => setDialog(null)} onSaved={handleSaved} />}
    </div>
  );
}
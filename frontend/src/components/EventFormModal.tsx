import { useState, type FormEvent, type ReactNode } from 'react';
import { eventsApi } from '../api/endpoints';
import { EVENT_CATEGORIES, type EventCategory, type EventInput, type EventItem } from '../types';
import { toDateTimeLocal } from '../utils/format';
import Modal from './Modal';
import { inputClass, primaryButton, secondaryButton } from './styles';

interface Props {
  event?: EventItem; // given = edit mode, missing = create mode
  onClose: () => void;
  onSaved: (message: string) => void;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <div className="mt-1">{children}</div>
    </label>
  );
}

export default function EventFormModal({ event, onClose, onSaved }: Props) {
  const isEdit = Boolean(event);
  const [form, setForm] = useState({
    eventCode: event?.eventCode ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    category: (event?.category ?? 'concert') as EventCategory,
    dateTime: event ? toDateTimeLocal(event.dateTime) : '',
    ticketPrice: event ? String(event.ticketPrice) : '',
    seatsAvailable: event ? String(event.seatsAvailable) : '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [field]: e.target.value });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    const payload: EventInput = {
      eventCode: form.eventCode.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      dateTime: new Date(form.dateTime).toISOString(),
      ticketPrice: Number(form.ticketPrice),
      seatsAvailable: Number(form.seatsAvailable),
    };
    try {
      if (event) {
        await eventsApi.update(event.id, payload);
        onSaved(`Updated "${payload.name}"`);
      } else {
        await eventsApi.create(payload);
        onSaved(`Created "${payload.name}"`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save event');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={isEdit ? 'Edit event' : 'New event'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <Field label="Event code">
          <input className={inputClass} value={form.eventCode} onChange={update('eventCode')} placeholder="e.g. CON-ROCK-01" required />
        </Field>
        <Field label="Name">
          <input className={inputClass} value={form.name} onChange={update('name')} required />
        </Field>
        <Field label="Venue">
          <input className={inputClass} value={form.venue} onChange={update('venue')} required />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Category">
            <select className={`${inputClass} capitalize`} value={form.category} onChange={update('category')}>
              {EVENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Date & time">
            <input className={inputClass} type="datetime-local" value={form.dateTime} onChange={update('dateTime')} required />
          </Field>
          <Field label="Ticket price (₹)">
            <input className={inputClass} type="number" min={0} value={form.ticketPrice} onChange={update('ticketPrice')} required />
          </Field>
          <Field label="Seats available">
            <input className={inputClass} type="number" min={0} step={1} value={form.seatsAvailable} onChange={update('seatsAvailable')} required />
          </Field>
        </div>

        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={secondaryButton} onClick={onClose}>Cancel</button>
          <button className={primaryButton} disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create event'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
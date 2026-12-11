import { useState } from 'react';
import { eventsApi } from '../api/endpoints';
import type { EventItem } from '../types';
import Modal from './Modal';
import { inputClass, primaryButton, secondaryButton } from './styles';

interface Props {
  event: EventItem;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export default function AddSeatsModal({ event, onClose, onSaved }: Props) {
  const [seats, setSeats] = useState(50);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const valid = Number.isInteger(seats) && seats >= 1;

  async function save() {
    setError('');
    setSaving(true);
    try {
      const updated = await eventsApi.addSeats(event.id, seats);
      onSaved(`Added ${seats} seats to "${event.name}" (now ${updated.seatsAvailable})`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add seats');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={`Add seats: ${event.name}`} onClose={onClose}>
      <p className="mb-3 text-sm text-slate-500">Currently {event.seatsAvailable} seats available.</p>
      <input
        className={inputClass}
        type="number"
        min={1}
        step={1}
        value={seats}
        onChange={(e) => setSeats(Number(e.target.value))}
        aria-label="Seats to add"
      />
      {!valid && <p className="mt-2 text-sm text-rose-600">Enter a whole number of at least 1.</p>}
      {error && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      <div className="mt-5 flex justify-end gap-2">
        <button className={secondaryButton} onClick={onClose}>Cancel</button>
        <button className={primaryButton} disabled={!valid || saving} onClick={save}>
          {saving ? 'Adding…' : 'Add seats'}
        </button>
      </div>
    </Modal>
  );
}
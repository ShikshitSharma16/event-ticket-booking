import { useState, type FormEvent } from 'react';
import { EVENT_CATEGORIES, type EventFilters } from '../types';
import { inputClass, primaryButton, secondaryButton } from './styles';

const EMPTY: EventFilters = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' };

interface Props {
  onSearch: (filters: EventFilters) => void;
  onReset: () => void;
}

/** Search form for name, venue, category, date range and price range. */
export default function SearchFilters({ onSearch, onReset }: Props) {
  const [form, setForm] = useState<EventFilters>(EMPTY);

  const update = (field: keyof EventFilters) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [field]: e.target.value });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSearch({
      ...form,
      // Date inputs give "YYYY-MM-DD": search from the start of the first day to the end of the last.
      from: form.from ? new Date(`${form.from}T00:00:00`).toISOString() : '',
      to: form.to ? new Date(`${form.to}T23:59:59`).toISOString() : '',
    });
  }

  function handleReset() {
    setForm(EMPTY);
    onReset();
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input className={inputClass} placeholder="Event name" value={form.name} onChange={update('name')} />
        <input className={inputClass} placeholder="Venue" value={form.venue} onChange={update('venue')} />
        <select className={inputClass} value={form.category} onChange={update('category')}>
          <option value="">All categories</option>
          {EVENT_CATEGORIES.map((c) => (
            <option key={c} value={c} className="capitalize">{c}</option>
          ))}
        </select>
        <div className="flex gap-2">
          <input className={inputClass} type="number" min={0} placeholder="Min ₹" value={form.minPrice} onChange={update('minPrice')} />
          <input className={inputClass} type="number" min={0} placeholder="Max ₹" value={form.maxPrice} onChange={update('maxPrice')} />
        </div>
        <label className="text-sm text-slate-500">
          From
          <input className={inputClass} type="date" value={form.from} onChange={update('from')} />
        </label>
        <label className="text-sm text-slate-500">
          To
          <input className={inputClass} type="date" value={form.to} onChange={update('to')} />
        </label>
        <div className="flex items-end gap-2 lg:col-span-2">
          <button className={`${primaryButton} flex-1`}>Search</button>
          <button type="button" className={secondaryButton} onClick={handleReset}>Clear</button>
        </div>
      </div>
    </form>
  );
}
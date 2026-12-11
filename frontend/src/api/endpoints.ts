import { apiRequest } from './client';
import type { AuthResponse, Booking, EventFilters, EventInput, EventItem } from '../types';

export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<AuthResponse>('/api/auth/login', { method: 'POST', body: { email, password } }),
  register: (name: string, email: string, password: string) =>
    apiRequest<AuthResponse>('/api/auth/register', { method: 'POST', body: { name, email, password } }),
};

export const eventsApi = {
  list: () => apiRequest<EventItem[]>('/api/events'),
  search: (filters: EventFilters) => {
    const params = new URLSearchParams(
      Object.entries(filters).filter(([, value]) => value) as [string, string][],
    );
    return apiRequest<EventItem[]>(`/api/events/search?${params}`);
  },
  create: (data: EventInput) => apiRequest<EventItem>('/api/events', { method: 'POST', body: data }),
  update: (id: string, data: Partial<EventInput>) =>
    apiRequest<EventItem>(`/api/events/${id}`, { method: 'PUT', body: data }),
  remove: (id: string) => apiRequest<void>(`/api/events/${id}`, { method: 'DELETE' }),
  addSeats: (id: string, seats: number) =>
    apiRequest<EventItem>(`/api/events/${id}/add-seats`, { method: 'POST', body: { seats } }),
  book: (id: string, tickets: number) =>
    apiRequest<Booking>(`/api/events/${id}/book`, { method: 'POST', body: { tickets } }),
};

export const bookingsApi = {
  mine: () => apiRequest<Booking[]>('/api/bookings/me'),
  cancel: (id: string) => apiRequest<Booking>(`/api/bookings/${id}/cancel`, { method: 'POST' }),
};
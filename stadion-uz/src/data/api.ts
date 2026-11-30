import type { Venue } from './venues';

export const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') || '';
export const SUPPORT_API_URL = process.env.EXPO_PUBLIC_SUPPORT_API_URL?.replace(/\/$/, '') || 'https://namarena-support-api.xusniddinxon.chatgpt.site';
export const VENUE_API_URL = process.env.EXPO_PUBLIC_VENUE_API_URL?.replace(/\/$/, '') || SUPPORT_API_URL;
export const AUTH_API_URL = process.env.EXPO_PUBLIC_AUTH_API_URL?.replace(/\/$/, '') || SUPPORT_API_URL;
export const ADMIN_URL = `${VENUE_API_URL}/admin`;
export type UserProfile = { id: string; email: string; name: string; picture: string };

export type RemoteBooking = {
  id: string; venue_id: string; date: string; slot: string;
  status: 'pending' | 'approved' | 'rejected'; phone?: string; venue_name?: string;
};

async function request<T>(path: string, options?: RequestInit, token?: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options?.headers },
  });
  if (!response.ok) throw new Error(`Server xatosi: ${response.status}`);
  return response.json() as Promise<T>;
}

async function authRequest<T>(path: string, options?: RequestInit, token?: string): Promise<T> {
  const response = await fetch(`${AUTH_API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options?.headers },
  });
  if (!response.ok) throw new Error(`Auth server xatosi: ${response.status}`);
  return response.json() as Promise<T>;
}

export const api = {
  support: (item: { name: string; email: string; category: string; subject: string; message: string; consent: boolean }) =>
    fetch(`${SUPPORT_API_URL}/support-requests`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(item) })
      .then(response => { if (!response.ok) throw new Error(`Server xatosi: ${response.status}`); return response.json() as Promise<{ id: string; status: string; notifications: { telegram: boolean; email: boolean } }>; }),
  googleLogin: (idToken: string) => authRequest<{ token: string; user: UserProfile }>('/auth/google', { method: 'POST', body: JSON.stringify({ id_token: idToken }) }),
  me: (token: string) => authRequest<UserProfile>('/auth/me', undefined, token),
  logout: (token: string) => authRequest<{ ok: boolean }>('/auth/logout', { method: 'POST' }, token),
  list: () => request<Venue[]>('/venues'),
  submit: (venue: Venue) => request<{ id: string }>('/venues', { method: 'POST', body: JSON.stringify(venue) }),
  listSharedVenues: async () => {
    const response = await fetch(`${VENUE_API_URL}/venues`);
    if (!response.ok) throw new Error(`Server xatosi: ${response.status}`);
    return response.json() as Promise<Venue[]>;
  },
  submitSharedVenue: async (venue: Venue) => {
    const response = await fetch(`${VENUE_API_URL}/venues`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(venue) });
    if (!response.ok) throw new Error(`Server xatosi: ${response.status}`);
    return response.json() as Promise<{ id: string; status: 'pending' }>;
  },
  login: (password: string) => request<{ token: string }>('/admin/login', { method: 'POST', body: JSON.stringify({ password }) }),
  pending: (token: string) => request<Venue[]>('/admin/submissions', undefined, token),
  moderate: (token: string, id: string, action: 'approve' | 'reject') =>
    request<{ ok: boolean }>(`/admin/submissions/${encodeURIComponent(id)}/${action}`, { method: 'POST' }, token),
  book: (venueId: string, date: string, slot: string, phone: string) =>
    request<{ id: string; secret: string; status: 'pending' }>('/booking-requests', {
      method: 'POST', body: JSON.stringify({ venue_id: venueId, date, slot, phone }),
    }),
  bookingStatus: (id: string, secret: string) => request<RemoteBooking>(`/booking-requests/${encodeURIComponent(id)}`, {
    headers: { 'X-Booking-Secret': secret },
  }),
  adminBookings: (token: string) => request<RemoteBooking[]>('/admin/booking-requests', undefined, token),
  moderateBooking: (token: string, id: string, action: 'approve' | 'reject') =>
    request<{ ok: boolean }>(`/admin/booking-requests/${encodeURIComponent(id)}/${action}`, { method: 'POST' }, token),
};

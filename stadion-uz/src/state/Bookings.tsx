import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { API_URL, api } from '../data/api';

export type Booking = { id: string; venueId: string; date: string; slot: string; createdAt: string; secret?: string; status?: 'pending' | 'approved' | 'rejected' };
type ContextValue = {
  bookings: Booking[]; ready: boolean;
  add: (venueId: string, date: string, slot: string, phone?: string) => Promise<boolean>;
  remove: (id: string) => Promise<void>;
  refreshStatuses: () => Promise<void>;
};
const KEY = 'stadion-uz-demo-bookings-v1';
const BookingContext = createContext<ContextValue | null>(null);

export function BookingsProvider({ children }: { children: React.ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then(value => { if (value) setBookings(JSON.parse(value) as Booking[]); })
      .catch(() => setBookings([])).finally(() => setReady(true));
  }, []);
  const add = async (venueId: string, date: string, slot: string, phone?: string) => {
    if (!ready || bookings.some(b => b.venueId === venueId && b.date === date && b.slot === slot && b.status !== 'rejected')) return false;
    const remote = API_URL ? await api.book(venueId, date, slot, phone ?? '') : null;
    const next: Booking[] = [...bookings, {
      id: remote?.id ?? `${Date.now()}-${Math.random()}`, venueId, date, slot,
      createdAt: new Date().toISOString(), secret: remote?.secret, status: remote?.status,
    }];
    await AsyncStorage.setItem(KEY, JSON.stringify(next)); setBookings(next);
    return true;
  };
  const refreshStatuses = async () => {
    if (!API_URL || !ready) return;
    const next = await Promise.all(bookings.map(async b => {
      if (!b.secret) return b;
      try { return { ...b, status: (await api.bookingStatus(b.id, b.secret)).status }; }
      catch { return b; }
    }));
    await AsyncStorage.setItem(KEY, JSON.stringify(next)); setBookings(next);
  };
  const remove = async (id: string) => {
    const next = bookings.filter(b => b.id !== id);
    await AsyncStorage.setItem(KEY, JSON.stringify(next)); setBookings(next);
  };
  return <BookingContext.Provider value={{ bookings, ready, add, remove, refreshStatuses }}>{children}</BookingContext.Provider>;
}

export function useBookings() {
  const context = useContext(BookingContext);
  if (!context) throw new Error('BookingsProvider is required');
  return context;
}

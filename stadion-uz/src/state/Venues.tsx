import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Venue, venues as examples } from '../data/venues';
import { API_URL, VENUE_API_URL, api } from '../data/api';

type VenueState = {
  approved: Venue[]; pending: Venue[]; ready: boolean; live: boolean; shared: boolean; loadError: boolean;
  refresh: () => Promise<void>;
  adminToken: string | null; login: (password: string) => Promise<void>;
  submit: (venue: Venue) => Promise<void>;
  approve: (id: string) => Promise<void>;
  reject: (id: string) => Promise<void>;
};
const Context = createContext<VenueState | null>(null);
const KEY = 'stadion-uz-local-venues-v1';

export function VenuesProvider({ children }: { children: React.ReactNode }) {
  const [approved, setApproved] = useState<Venue[]>(examples);
  const [pending, setPending] = useState<Venue[]>([]);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  useEffect(() => {
    if (VENUE_API_URL && !API_URL) {
      api.listSharedVenues().then(items => { setApproved(items.length ? items : examples); setLoadError(false); })
        .catch(() => { setApproved(examples); setLoadError(true); }).finally(() => setReady(true));
      return;
    }
    if (API_URL) {
      api.list().then(items => { setApproved(items); setLoadError(false); }).catch(() => { setApproved([]); setLoadError(true); }).finally(() => setReady(true));
      return;
    }
    AsyncStorage.getItem(KEY).then(value => {
      if (value) {
        const saved = JSON.parse(value) as { approved: Venue[]; pending: Venue[] };
        setApproved([...examples, ...saved.approved]); setPending(saved.pending);
      }
    }).catch(() => {}).finally(() => setReady(true));
  }, []);
  const save = async (a: Venue[], p: Venue[]) => {
    await AsyncStorage.setItem(KEY, JSON.stringify({ approved: a.filter(v => !v.demo), pending: p }));
    setApproved(a); setPending(p);
  };
  const refresh = async () => {
    if (VENUE_API_URL && !API_URL) {
      try { const items = await api.listSharedVenues(); setApproved(items.length ? items : examples); setLoadError(false); }
      catch { setLoadError(true); }
      return;
    }
    if (!API_URL) return;
    try { setApproved(await api.list()); setLoadError(false); }
    catch { setLoadError(true); }
  };
  const submit = async (venue: Venue) => {
    if (VENUE_API_URL && !API_URL) { await api.submitSharedVenue(venue); return; }
    if (API_URL) { await api.submit(venue); return; }
    await save(approved, [...pending, venue]);
  };
  const login = async (password: string) => {
    if (!API_URL) return;
    const result = await api.login(password);
    const items = await api.pending(result.token);
    setAdminToken(result.token); setPending(items);
  };
  const approve = async (id: string) => {
    if (API_URL) {
      if (!adminToken) throw new Error('Admin login required');
      await api.moderate(adminToken, id, 'approve');
      const [items, published] = await Promise.all([api.pending(adminToken), api.list()]);
      setPending(items); setApproved(published); return;
    }
    const venue = pending.find(v => v.id === id);
    if (venue) await save([...approved, venue], pending.filter(v => v.id !== id));
  };
  const reject = async (id: string) => {
    if (API_URL) {
      if (!adminToken) throw new Error('Admin login required');
      await api.moderate(adminToken, id, 'reject');
      setPending(await api.pending(adminToken)); return;
    }
    await save(approved, pending.filter(v => v.id !== id));
  };
  return <Context.Provider value={{ approved, pending, ready, live: !!API_URL, shared: !!VENUE_API_URL, loadError, refresh, adminToken, login, submit, approve, reject }}>{children}</Context.Provider>;
}

export function useVenues() {
  const context = useContext(Context);
  if (!context) throw new Error('VenuesProvider is required');
  return context;
}

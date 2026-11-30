import * as SecureStore from 'expo-secure-store';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, UserProfile } from '../data/api';
import { googleSignOut, signInWithGoogle } from '../data/google';

type Account = { user: UserProfile | null; busy: boolean; error: boolean; signIn: () => Promise<void>; signOut: () => Promise<void> };
const Context = createContext<Account | null>(null);
const KEY = 'namarena-session';
export function AccountProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(false);
  useEffect(() => { SecureStore.getItemAsync(KEY).then(async token => {
    if (token) try { setUser(await api.me(token)); } catch { await SecureStore.deleteItemAsync(KEY); }
  }).catch(() => {}).finally(() => setBusy(false)); }, []);
  const signIn = async () => {
    if (busy) return;
    setBusy(true); setError(false);
    try {
      const idToken = await signInWithGoogle();
      if (!idToken) return;
      const result = await api.googleLogin(idToken);
      await SecureStore.setItemAsync(KEY, result.token);
      setUser(result.user);
    } catch {
      setError(true);
    } finally { setBusy(false); }
  };
  const signOut = async () => {
    const token = await SecureStore.getItemAsync(KEY);
    if (token) await api.logout(token).catch(() => {});
    await SecureStore.deleteItemAsync(KEY);
    await googleSignOut();
    setUser(null); setError(false);
  };
  return <Context.Provider value={{ user, busy, error, signIn, signOut }}>{children}</Context.Provider>;
}
export function useAccount() { const value = useContext(Context); if (!value) throw new Error('AccountProvider required'); return value; }

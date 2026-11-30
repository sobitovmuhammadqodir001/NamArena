import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '../components/UI';
import { formatPrice } from '../data/venues';
import { useVenues } from '../state/Venues';
import { api, RemoteBooking } from '../data/api';
import { usePreferences } from '../state/Preferences';

export default function Admin() {
  const colors = useColors();
  const styles = makeStyles(colors);
  const { t, language } = usePreferences();
  const insets = useSafeAreaInsets();
  const { pending, approved, approve, reject, live, adminToken, login } = useVenues();
  const [password, setPassword] = useState(''); const [loggingIn, setLoggingIn] = useState(false);
  const [bookingRequests, setBookingRequests] = useState<RemoteBooking[]>([]);
  useEffect(() => {
    if (live && adminToken) api.adminBookings(adminToken).then(setBookingRequests).catch(() => Alert.alert(t('serverError'), t('retry')));
  }, [live, adminToken, t]);
  const signIn = async () => {
    setLoggingIn(true);
    try { await login(password); setPassword(''); }
    catch { Alert.alert(t('adminLogin'), t('loginFailed')); }
    finally { setLoggingIn(false); }
  };
  const act = (id: string, positive: boolean) => Alert.alert(positive ? t('approve') : t('reject'), t('reviewAction'), [
    { text: t('cancel'), style: 'cancel' },
    { text: positive ? t('approve') : t('reject'), onPress: () => (positive ? approve(id) : reject(id)).catch(() => Alert.alert(t('serverError'), t('retry'))) },
  ]);
  const actBooking = (id: string, positive: boolean) => Alert.alert(positive ? t('approve') : t('reject'), t('bookingCheck'), [
    { text: t('cancel'), style: 'cancel' },
    { text: positive ? t('approve') : t('reject'), onPress: async () => {
      if (!adminToken) return;
      try { await api.moderateBooking(adminToken, id, positive ? 'approve' : 'reject'); setBookingRequests(await api.adminBookings(adminToken)); }
      catch { Alert.alert(t('serverError'), t('bookingConflict')); }
    } },
  ]);
  return <View style={{ flex: 1, backgroundColor: colors.cream, paddingTop: insets.top }}><ScrollView contentContainerStyle={{ padding: 20 }}>
    <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  {t('back')}</Text></Pressable>
    <Text style={styles.title}>{t('admin')}</Text>{!live && <Text style={styles.warning}>{t('adminDemo')}</Text>}
    {live && !adminToken ? <View style={styles.card}><Text style={styles.venue}>{t('adminLogin')}</Text><Text style={styles.small}>{t('adminHint')}</Text>
      <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder={t('adminPassword')} style={{ backgroundColor: colors.cream, padding: 13, borderRadius: 11, marginTop: 15 }} />
      <Pressable disabled={loggingIn} onPress={signIn} style={[styles.approve, { marginTop: 12 }]}><Text style={{ color: colors.buttonText, fontWeight: '800' }}>{loggingIn ? t('checking') : t('login')}</Text></Pressable>
    </View> : null}
    {(!live || adminToken) && <>
    <View style={styles.stats}><View><Text style={styles.number}>{pending.length}</Text><Text style={styles.small}>{t('pending')}</Text></View><View><Text style={styles.number}>{approved.filter(v => !v.demo).length}</Text><Text style={styles.small}>{t('approved')}</Text></View></View>
    <Pressable onPress={() => router.push('/submit')} style={[styles.approve, { marginTop: 18, alignSelf: 'flex-start' }]}><Text style={{ color: colors.buttonText, fontWeight: '800' }}>+  {t('addManual')}</Text></Pressable>
    <Text style={styles.section}>{t('newSubmissions')}</Text>
    {pending.length === 0 && <View style={styles.card}><Text style={styles.small}>{t('noSubmissions')}</Text></View>}
    {pending.map(v => <View key={v.id} style={styles.card}>
      <Text style={styles.venue}>{v.name}</Text><Text style={styles.small}>{v.district} · {v.address}</Text>
      <Text style={styles.small}>⌖ {v.latitude.toFixed(5)}, {v.longitude.toFixed(5)}</Text>
      <Text style={styles.small}>☎ {v.phone}     ⚽ {v.players}</Text><Text style={styles.price}>{formatPrice(v.price, language)}</Text>
      <View style={styles.actions}><Pressable onPress={() => act(v.id, false)} style={styles.reject}><Text style={{ color: '#9B3939', fontWeight: '700' }}>{t('reject')}</Text></Pressable><Pressable onPress={() => act(v.id, true)} style={styles.approve}><Text style={{ color: colors.buttonText, fontWeight: '800' }}>{t('approve')}</Text></Pressable></View>
    </View>)}
    {live && <><Text style={styles.section}>{t('bookingRequests')} ({bookingRequests.length})</Text>
      {bookingRequests.length === 0 && <View style={styles.card}><Text style={styles.small}>{t('noRequests')}</Text></View>}
      {bookingRequests.map(b => <View key={b.id} style={styles.card}>
        <Text style={styles.venue}>{b.venue_name}</Text><Text style={styles.small}>{b.date}  ·  {b.slot}</Text>
        <Text style={styles.small}>☎ {b.phone}</Text><Text style={[styles.small, { marginTop: 8 }]}>{t('verifyOwner')}</Text>
        <View style={styles.actions}><Pressable onPress={() => actBooking(b.id, false)} style={styles.reject}><Text style={{ color: '#9B3939', fontWeight: '700' }}>{t('reject')}</Text></Pressable><Pressable onPress={() => actBooking(b.id, true)} style={styles.approve}><Text style={{ color: colors.buttonText, fontWeight: '800' }}>{t('approve')}</Text></Pressable></View>
      </View>)}
    </>}
    </>}
  </ScrollView></View>;
}
const makeStyles = (colors: ReturnType<typeof useColors>) => StyleSheet.create({
  back: { color: colors.green, fontWeight: '700', fontSize: 16, marginBottom: 20 }, title: { color: colors.dark, fontSize: 28, fontWeight: '900' },
  warning: { color: '#795B20', backgroundColor: '#FFF0C9', padding: 14, borderRadius: 12, overflow: 'hidden', lineHeight: 19, marginTop: 12, fontSize: 12 },
  stats: { flexDirection: 'row', gap: 15, marginTop: 20 }, number: { fontSize: 27, fontWeight: '900', color: colors.green }, small: { color: colors.muted, marginTop: 5, lineHeight: 19 },
  section: { fontSize: 19, fontWeight: '800', color: colors.dark, marginVertical: 20 }, card: { backgroundColor: colors.card, borderRadius: 18, padding: 17, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
  venue: { color: colors.dark, fontWeight: '800', fontSize: 17, marginBottom: 5 }, price: { color: colors.green, fontWeight: '700', marginTop: 10 },
  actions: { flexDirection: 'row', gap: 9, marginTop: 16 }, reject: { backgroundColor: '#FBEAEA', borderRadius: 12, padding: 12, flex: 1, alignItems: 'center' }, approve: { backgroundColor: colors.green, borderRadius: 12, padding: 12, flex: 1, alignItems: 'center' },
});

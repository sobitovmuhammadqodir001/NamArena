import React from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '../components/BottomNav';
import { useColors } from '../components/UI';
import { useBookings } from '../state/Bookings';
import { useVenues } from '../state/Venues';
import { usePreferences } from '../state/Preferences';

export default function Bookings() {
  const colors = useColors();
  const { t } = usePreferences();
  const insets = useSafeAreaInsets(); const { bookings, remove, refreshStatuses } = useBookings(); const { approved, live } = useVenues();
  return <View style={{ flex: 1, backgroundColor: colors.cream, paddingTop: insets.top }}>
    <ScrollView contentContainerStyle={{ padding: 20, flexGrow: 1 }}>
      <Text style={{ color: colors.dark, fontWeight: '900', fontSize: 28 }}>{t('bookings')}</Text>
      <Text style={{ color: colors.muted, marginTop: 8 }}>{live ? t('requestStatus') : t('localBookings')}</Text>
      {live && <Pressable onPress={() => refreshStatuses().catch(() => Alert.alert('Xatolik'))}><Text style={{ color: colors.green, fontWeight: '700', marginTop: 16 }}>↻ {t('refresh')}</Text></Pressable>}
      {bookings.length === 0 ? <View style={{ alignItems: 'center', marginTop: 100 }}><Text style={{ fontSize: 44 }}>⌖</Text><Text style={{ color: colors.dark, fontSize: 18, fontWeight: '800', marginTop: 13 }}>{t('noBookings')}</Text><Text style={{ color: colors.muted, marginTop: 7 }}>{t('chooseMap')}</Text><Pressable onPress={() => router.replace('/')}><Text style={{ color: colors.green, fontWeight: '800', marginTop: 22 }}>{t('goMap')} →</Text></Pressable></View> : null}
      {bookings.map(b => <View key={b.id} style={{ backgroundColor: colors.card, borderRadius: 17, padding: 17, marginTop: 15 }}>
        <Text style={{ color: colors.dark, fontSize: 17, fontWeight: '800' }}>{approved.find(v => v.id === b.venueId)?.name ?? 'Maydon'}</Text>
        <Text style={{ color: colors.muted, marginTop: 9 }}>{b.date}  ·  {b.slot}</Text>
        <Text style={{ color: b.status === 'approved' ? colors.green : '#A36A1E', marginTop: 9, fontSize: 12, fontWeight: '700' }}>{live ? (b.status === 'approved' ? `✓ ${t('approved')}` : b.status === 'rejected' ? t('rejected') : t('pending')) : t('demoBooking')}</Text>
        <Pressable onPress={() => Alert.alert(t('delete'), live ? 'Bu amal serverdagi so‘rovni bekor qilmaydi.' : 'Shu qurilmadagi sinov bron o‘chirilsinmi?', [{ text: t('back') }, { text: t('delete'), onPress: () => remove(b.id).catch(() => Alert.alert('Xatolik')) }])}><Text style={{ color: '#A64646', fontWeight: '700', marginTop: 14 }}>{live ? t('remove') : t('delete')}</Text></Pressable>
      </View>)}
    </ScrollView><BottomNav active="bookings" />
  </View>;
}

import React, { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors, PitchArt } from '../../components/UI';
import { demoSlots, formatPrice, upcomingDates } from '../../data/venues';
import { useVenues } from '../../state/Venues';
import { useBookings } from '../../state/Bookings';
import { usePreferences } from '../../state/Preferences';

export default function VenueDetail() {
  const colors = useColors();
  const styles = makeStyles(colors);
  const { t, language } = usePreferences();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { approved, live } = useVenues();
  const { bookings, add } = useBookings();
  const venue = approved.find(v => v.id === id);
  const dates = upcomingDates(7, language);
  const [date, setDate] = useState(dates[0].value);
  const [slot, setSlot] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  if (!venue) return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><Text>{t('none')}</Text><Pressable onPress={() => router.back()}><Text>{t('back')}</Text></Pressable></View>;
  const book = async () => {
    if (!slot) return;
    if (live && phone.replace(/\D/g, '').length < 9) return Alert.alert(t('phone'), t('phoneRequired'));
    try {
      if (!(await add(venue.id, date, slot, phone))) return Alert.alert(t('duplicate'), t('duplicateHint'));
      Alert.alert(live ? t('requestSent') : t('demoSaved'), live ? t('requestHint') : t('demoHint'), [{ text: t('bookings'), onPress: () => router.replace('/bookings') }]);
    } catch { Alert.alert(t('serverError'), t('retry')); }
  };
  return <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: colors.cream }}>
    <ScrollView contentContainerStyle={{ paddingBottom: 110 }}>
      <View style={styles.hero}><PitchArt /><Pressable onPress={() => router.back()} style={styles.back}><Text style={{ fontSize: 20, color: colors.dark }}>‹</Text></Pressable></View>
      <View style={styles.body}>
        <Text style={styles.label}>NAMANGAN  /  {venue.district.toLocaleUpperCase()}</Text>
        <Text style={styles.title}>{venue.name}</Text>
        <Text style={styles.address}>⌖ {venue.address}</Text>
        <View style={styles.stats}><View><Text style={styles.statLabel}>{t('game')}</Text><Text style={styles.stat}>{venue.players}</Text></View><View><Text style={styles.statLabel}>{t('surface')}</Text><Text style={styles.stat}>{venue.surface}</Text></View></View>
        <Text style={styles.section}>{t('venueAbout')}</Text><Text style={styles.description}>{venue.description}</Text>
        <View style={styles.chips}>{venue.features.map(f => <Text key={f} style={styles.chip}>✓  {f}</Text>)}</View>
        {venue.phone && <Pressable onPress={() => Linking.openURL(`tel:${venue.phone}`)}><Text style={styles.link}>☎  {venue.phone}</Text></Pressable>}
        <Text style={styles.section}>{t('selectDate')}</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 4 }}>{dates.map(d => <Pressable key={d.value} onPress={() => { setDate(d.value); setSlot(null); }} style={[styles.date, date === d.value && styles.active]}><Text style={[styles.dateText, date === d.value && styles.activeText]}>{d.weekday}</Text><Text style={[styles.dateNumber, date === d.value && styles.activeText]}>{d.day}</Text></Pressable>)}</ScrollView>
        <Text style={styles.section}>{t('selectTime')}</Text><View style={styles.slots}>{demoSlots.map(s => {
          const taken = bookings.some(b => b.venueId === venue.id && b.date === date && b.slot === s);
          return <Pressable key={s} disabled={taken} onPress={() => setSlot(s)} style={[styles.slot, slot === s && styles.active, taken && { opacity: 0.35 }]}><Text style={[styles.slotText, slot === s && styles.activeText]}>{s}</Text></Pressable>;
        })}</View>
        <Text style={styles.notice}>{t('scheduleNotice')}</Text>
        {live && <><Text style={styles.section}>{t('phone')}</Text><TextInput value={phone} onChangeText={setPhone} placeholder="+998 90 123 45 67" keyboardType="phone-pad" style={styles.phoneInput} /><Text style={styles.notice}>{t('phoneNotice')}</Text></>}
      </View>
    </ScrollView>
    <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}><View><Text style={styles.statLabel}>{t('hourly')}</Text><Text style={{ color: colors.dark, fontWeight: '800' }}>{formatPrice(venue.price, language)}</Text></View><Pressable disabled={!slot} onPress={book} style={[styles.button, !slot && { opacity: 0.45 }]}><Text style={{ color: colors.buttonText, fontWeight: '800' }}>{live ? t('sendRequest') : t('demoBook')} →</Text></Pressable></View>
  </View>;
}
const makeStyles = (colors: ReturnType<typeof useColors>) => StyleSheet.create({
  hero: { position: 'relative' }, back: { position: 'absolute', top: 14, left: 18, backgroundColor: colors.card, borderRadius: 13, width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  body: { padding: 20 }, label: { color: colors.green, fontWeight: '800', fontSize: 11, letterSpacing: 1 },
  title: { color: colors.dark, fontSize: 27, fontWeight: '900', marginTop: 7 }, address: { color: colors.muted, marginTop: 7 },
  stats: { flexDirection: 'row', gap: 35, borderBottomWidth: 1, borderColor: colors.border, paddingVertical: 22 },
  statLabel: { color: colors.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1 }, stat: { color: colors.dark, fontWeight: '800', marginTop: 5 },
  section: { color: colors.dark, fontSize: 19, fontWeight: '800', marginTop: 24, marginBottom: 12 },
  description: { color: colors.muted, fontSize: 14, lineHeight: 22 }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  chip: { backgroundColor: colors.card, color: colors.green, borderRadius: 12, overflow: 'hidden', paddingVertical: 9, paddingHorizontal: 12, fontSize: 12, fontWeight: '700' },
  link: { color: colors.green, marginTop: 18, fontWeight: '700' },
  date: { width: 59, height: 67, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  active: { backgroundColor: colors.green, borderColor: colors.green }, activeText: { color: colors.buttonText },
  dateText: { color: colors.muted, fontSize: 11 }, dateNumber: { color: colors.dark, fontSize: 19, fontWeight: '800' },
  slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 }, slot: { paddingHorizontal: 18, paddingVertical: 13, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, borderRadius: 12 },
  slotText: { color: colors.dark, fontWeight: '700' }, notice: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 16 },
  phoneInput: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 13, paddingHorizontal: 15, height: 50, color: colors.dark },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 18, paddingTop: 12, backgroundColor: colors.card, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderColor: colors.border },
  button: { backgroundColor: colors.green, borderRadius: 14, paddingHorizontal: 20, paddingVertical: 16 },
});

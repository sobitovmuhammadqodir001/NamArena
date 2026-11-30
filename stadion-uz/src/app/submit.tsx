import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PinPicker } from '../components/MapPanel';
import { useColors } from '../components/UI';
import { useVenues } from '../state/Venues';
import { Venue } from '../data/venues';
import { usePreferences } from '../state/Preferences';
import { ADMIN_URL } from '../data/api';

export default function Submit() {
  const colors = useColors();
  const styles = makeStyles(colors);
  const { t } = usePreferences();
  const insets = useSafeAreaInsets();
  const { submit, shared } = useVenues();
  const [name, setName] = useState(''); const [district, setDistrict] = useState('Namangan shahri');
  const [address, setAddress] = useState(''); const [phone, setPhone] = useState('');
  const [price, setPrice] = useState(''); const [players, setPlayers] = useState('5 × 5');
  const [surface, setSurface] = useState('Sun’iy qoplama'); const [features, setFeatures] = useState('Yoritish, kiyinish xonasi');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState(40.9983); const [longitude, setLongitude] = useState(71.6726);
  const [latText, setLatText] = useState('40.99830'); const [lngText, setLngText] = useState('71.67260');
  const [pinSelected, setPinSelected] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(false);
  const applyCoordinates = () => {
    const lat = Number(latText.replace(',', '.')), lng = Number(lngText.replace(',', '.'));
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 40.2 || lat > 41.6 || lng < 70.5 || lng > 72.5) {
      setLatText(latitude.toFixed(5)); setLngText(longitude.toFixed(5));
      Alert.alert(t('location'), t('invalidRegion')); return;
    }
    setLatitude(lat); setLongitude(lng); setPinSelected(true);
  };
  const send = async () => {
    const lat = Number(latitude), lng = Number(longitude), amount = Number(price.replace(/\s/g, ''));
    if (name.trim().length < 3 || district.trim().length < 2 || address.trim().length < 5 || phone.replace(/\D/g, '').length < 9 || !Number.isFinite(amount) || amount <= 0) {
      return Alert.alert(t('invalidForm'), t('invalidFormHint'));
    }
    if (!pinSelected) return Alert.alert(t('location'), t('invalidLocation'));
    if (lat < 40.2 || lat > 41.6 || lng < 70.5 || lng > 72.5) return Alert.alert(t('location'), t('invalidRegion'));
    const venue: Venue = { id: `venue-${Date.now()}`, name: name.trim(), district: district.trim(), address: address.trim(), phone: phone.trim(),
      latitude: lat, longitude: lng, players: players.trim(), price: amount, surface: surface.trim(),
      features: features.split(',').map(x => x.trim()).filter(Boolean), description: description.trim(), demo: false };
    setSaving(true); setError(false);
    try {
      await submit(venue);
      if (Platform.OS === 'web') setSubmitted(true);
      else Alert.alert(t('submitSuccess'), shared ? t('submitReview') : t('localNotice'), [{ text: t('gotIt'), onPress: () => router.replace('/') }]);
    }
    catch {
      if (Platform.OS === 'web') setError(true);
      else Alert.alert(t('serverError'), t('retry'));
    }
    finally { setSaving(false); }
  };
  const field = (label: string, value: string, onChangeText: (v: string) => void, placeholder: string, keyboardType: 'default' | 'phone-pad' | 'numeric' = 'default') =>
    <View style={{ marginBottom: 15 }}><Text style={styles.label}>{label}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#9DAAA1" keyboardType={keyboardType} style={styles.input} /></View>;
  return <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.cream, paddingTop: insets.top }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView contentContainerStyle={{ padding: 19, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹  {t('back')}</Text></Pressable>
      <Text style={styles.title}>{t('add')}</Text><Text style={styles.subtitle}>{t('submitIntro')}</Text>
      <View style={styles.form}>
        {field(t('venueName'), name, setName, 'NamArena')}
        {field(t('district'), district, setDistrict, 'Namangan')}
        {field(t('address'), address, setAddress, 'Namangan')}
        {field(t('contactPhone'), phone, setPhone, '+998 90 123 45 67', 'phone-pad')}
        {field(t('price'), price, setPrice, '150000', 'numeric')}
        {field(t('players'), players, setPlayers, '5 × 5')}
        {field(t('covering'), surface, setSurface, '')}
        {field(t('amenities'), features, setFeatures, '')}
        {field(t('venueAbout'), description, setDescription, '')}
        <Text style={styles.label}>{t('location')}</Text>
        <PinPicker latitude={latitude} longitude={longitude} onChange={(a: number, b: number) => { setLatitude(a); setLongitude(b); setLatText(a.toFixed(5)); setLngText(b.toFixed(5)); setPinSelected(true); }} />
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 11 }}>
          <TextInput accessibilityLabel="Kenglik" value={latText} onChangeText={setLatText} onBlur={applyCoordinates} keyboardType="decimal-pad" style={[styles.input, { flex: 1 }]} />
          <TextInput accessibilityLabel="Uzunlik" value={lngText} onChangeText={setLngText} onBlur={applyCoordinates} keyboardType="decimal-pad" style={[styles.input, { flex: 1 }]} />
        </View>
        {!shared && <Text style={styles.hint}>{t('localNotice')}</Text>}
        {submitted && <View accessibilityRole="alert" style={styles.notice}><Text style={styles.noticeTitle}>{t('submitSuccess')}</Text><Text style={styles.noticeText}>{shared ? t('submitReview') : t('localNotice')}</Text></View>}
        {error && <View accessibilityRole="alert" style={styles.notice}><Text style={styles.noticeTitle}>{t('serverError')}</Text><Text style={styles.noticeText}>{t('retry')}</Text></View>}
        <Pressable disabled={saving || submitted} onPress={submitted ? undefined : send} style={[styles.button, submitted && { opacity: 0.5 }]}><Text style={{ color: colors.buttonText, fontWeight: '800', textAlign: 'center' }}>{saving ? t('saving') : submitted ? t('submitSuccess') : `${t('submit')} →`}</Text></Pressable>
        {submitted && <Pressable onPress={() => router.replace('/')}><Text style={styles.adminLink}>{t('back')}</Text></Pressable>}
      </View>
      <Pressable onPress={() => Linking.openURL(ADMIN_URL)}><Text style={styles.adminLink}>{t('admin')} →</Text></Pressable>
    </ScrollView>
  </KeyboardAvoidingView>;
}
const makeStyles = (colors: ReturnType<typeof useColors>) => StyleSheet.create({
  back: { color: colors.green, fontWeight: '700', fontSize: 16, marginBottom: 24 }, title: { color: colors.dark, fontSize: 28, fontWeight: '900' },
  subtitle: { color: colors.muted, lineHeight: 21, marginTop: 7, marginBottom: 22 }, form: { backgroundColor: colors.card, padding: 17, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
  label: { color: colors.dark, fontWeight: '700', fontSize: 13, marginBottom: 7 },
  input: { backgroundColor: colors.cream, borderRadius: 12, paddingHorizontal: 13, height: 47, color: colors.dark, fontSize: 14, borderWidth: 1, borderColor: colors.border },
  hint: { color: colors.muted, lineHeight: 18, fontSize: 12, marginTop: 13 },
  button: { backgroundColor: colors.green, borderRadius: 13, padding: 17, marginTop: 18 }, adminLink: { textAlign: 'center', color: colors.green, fontWeight: '700', padding: 19 },
  notice: { backgroundColor: colors.cream, borderColor: colors.border, borderWidth: 1, borderRadius: 12, padding: 15, marginTop: 16 },
  noticeTitle: { color: colors.dark, fontSize: 16, fontWeight: '800' }, noticeText: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 5 },
});

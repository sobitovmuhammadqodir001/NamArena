import React, { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '../components/BottomNav';
import { MapPanel } from '../components/MapPanel';
import { useColors, VenueCard } from '../components/UI';
import { useVenues } from '../state/Venues';
import { formatPrice } from '../data/venues';
import { usePreferences } from '../state/Preferences';

export default function Home() {
  const colors = useColors();
  const styles = makeStyles(colors);
  const { t, language } = usePreferences();
  const insets = useSafeAreaInsets();
  const { approved, live, loadError, refresh } = useVenues();
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'map' | 'list'>('map');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const filtered = useMemo(() => approved.filter(v => `${v.name} ${v.district} ${v.address}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())), [approved, query]);
  const selected = filtered.find(v => v.id === selectedId);
  return <View style={{ flex: 1, backgroundColor: colors.cream, paddingTop: insets.top }}>
    <View style={styles.header}>
      <View style={styles.brand}><View style={styles.logo}><Image source={require('../../assets/icon.png')} style={{ width: 42, height: 42 }} /></View><View><Text style={styles.title}>NamArena</Text><Text style={styles.city}>⌖ {t('city')}</Text></View></View>
      <TextInput value={query} onChangeText={setQuery} placeholder={t('search')} placeholderTextColor={colors.muted} style={styles.search} />
      <View style={styles.controls}>
        <Text style={styles.count}>{filtered.length} {t('venues')}  ·  {live ? 'Namangan' : t('sample')}</Text>
        <Pressable onPress={() => { setMode(mode === 'map' ? 'list' : 'map'); setSelectedId(null); }} style={styles.toggle}><Text style={{ color: colors.green, fontWeight: '800' }}>{mode === 'map' ? `☷ ${t('list')}` : `⌖ ${t('map')}`}</Text></Pressable>
      </View>
      {loadError && <Pressable onPress={() => refresh()} style={{ backgroundColor: '#FFF0C9', padding: 9, borderRadius: 9, marginTop: 8 }}><Text style={{ color: '#795B20', fontSize: 12 }}>{t('retry')}</Text></Pressable>}
    </View>
    {mode === 'map' ? <View style={{ flex: 1 }}>
      <MapPanel venues={filtered} selectedId={selectedId} onSelect={setSelectedId} />
      {selected ? <View style={styles.popover}>
        <Pressable onPress={() => setSelectedId(null)} style={{ alignSelf: 'flex-end' }}><Text style={{ color: colors.muted, fontSize: 20 }}>×</Text></Pressable>
        <Text style={styles.venueTitle}>{selected.name}</Text>
        <Text style={styles.detail}>⌖ {selected.address}</Text>
        <Text style={styles.detail}>⚽ {selected.players}    ·    {selected.surface}</Text>
        <View style={styles.popBottom}><Text style={{ color: colors.green, fontWeight: '800' }}>{formatPrice(selected.price, language)}</Text><Pressable style={styles.open} onPress={() => router.push(`/venue/${selected.id}`)}><Text style={{ color: colors.buttonText, fontWeight: '800' }}>{t('details')} →</Text></Pressable></View>
      </View> : null}
    </View> : <ScrollView contentContainerStyle={{ padding: 17, paddingBottom: 35 }}>
      {filtered.map(v => <VenueCard key={v.id} venue={v} />)}
      {filtered.length === 0 && <Text style={{ color: colors.muted, textAlign: 'center', marginTop: 50 }}>{t('noResults')}</Text>}
    </ScrollView>}
    <BottomNav active="map" />
  </View>;
}

const makeStyles = (colors: ReturnType<typeof useColors>) => StyleSheet.create({
  header: { backgroundColor: colors.card, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 13, zIndex: 2 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 15 },
  logo: { width: 42, height: 42, borderRadius: 10, backgroundColor: '#D8D6D2', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 23, fontWeight: '900', color: colors.dark }, city: { color: colors.muted, fontSize: 12, marginTop: 2 },
  search: { height: 47, backgroundColor: colors.cream, borderRadius: 14, paddingHorizontal: 16, color: colors.dark, fontSize: 14 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 11 },
  count: { color: colors.muted, fontSize: 11 }, toggle: { paddingHorizontal: 10, paddingVertical: 6 },
  popover: { position: 'absolute', bottom: 16, left: 16, right: 16, backgroundColor: colors.card, borderRadius: 20, padding: 18, elevation: 9 },
  venueTitle: { color: colors.dark, fontWeight: '800', fontSize: 18, marginTop: -10 },
  detail: { color: colors.muted, marginTop: 7, fontSize: 13 },
  popBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 15, gap: 8 },
  open: { backgroundColor: colors.green, borderRadius: 12, paddingHorizontal: 15, paddingVertical: 12 },
});

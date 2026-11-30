import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import type { Venue } from '../data/venues';
import { formatPrice } from '../data/venues';
import { usePreferences } from '../state/Preferences';

export const colors = { dark: '#111216', green: '#24262B', lime: '#D8DADD', cream: '#F5F5F3', muted: '#777A80', border: '#E4E5E6' };
export const darkColors = { dark: '#F4F2EF', green: '#D8D6D2', lime: '#777A80', cream: '#121316', muted: '#ACADB0', border: '#3A3B40', card: '#202126', buttonText: '#111216' };
export function useColors() {
  const { theme } = usePreferences();
  return theme === 'dark' ? darkColors : { ...colors, card: '#FFFFFF', buttonText: '#FFFFFF' };
}

export function PitchArt({ compact = false }: { compact?: boolean }) {
  const palette = useColors();
  return <View style={[styles.pitch, compact && { height: 98 }, { backgroundColor: palette.card }]}>
    <View style={styles.pitchLine} /><View style={styles.midline} /><View style={styles.circle} />
    <View style={styles.leftBox} /><View style={styles.rightBox} />
    <View style={styles.ball}><Text style={{ fontSize: 15 }}>⚽</Text></View>
  </View>;
}

export function VenueCard({ venue, onPress }: { venue: Venue; onPress?: () => void }) {
  const palette = useColors();
  const { language } = usePreferences();
  return <Pressable onPress={onPress ?? (() => router.push(`/venue/${venue.id}`))} style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
    <PitchArt compact />
    <View style={{ padding: 15 }}>
      <View style={styles.row}><Text style={[styles.name, { color: palette.dark }]} numberOfLines={1}>{venue.name}</Text><Text style={[styles.arrow, { color: palette.green }]}>↗</Text></View>
      <Text style={[styles.sub, { color: palette.muted }]}>⌖ {venue.district}  ·  {venue.players}</Text>
      <View style={[styles.row, { marginTop: 12 }]}><Text style={[styles.price, { color: palette.green }]}>{formatPrice(venue.price, language)}</Text>{venue.demo && <Text style={styles.tag}>{({ uz: 'Sinov', ru: 'Демо', en: 'Demo' })[language]}</Text>}</View>
    </View>
  </Pressable>;
}

const styles = StyleSheet.create({
  pitch: { height: 172, backgroundColor: '#555960', borderTopLeftRadius: 19, borderTopRightRadius: 19, overflow: 'hidden', justifyContent: 'center' },
  pitchLine: { position: 'absolute', borderWidth: 2, borderColor: '#DDE0E3', top: 15, bottom: 15, left: 20, right: 20, borderRadius: 3 },
  midline: { width: 2, backgroundColor: '#DDE0E3', position: 'absolute', top: 15, bottom: 15, alignSelf: 'center' },
  circle: { width: 52, height: 52, borderRadius: 26, borderWidth: 2, borderColor: '#DDE0E3', alignSelf: 'center' },
  leftBox: { position: 'absolute', left: 20, width: 27, height: 54, borderWidth: 2, borderLeftWidth: 0, borderColor: '#DDE0E3', alignSelf: 'center' },
  rightBox: { position: 'absolute', right: 20, width: 27, height: 54, borderWidth: 2, borderRightWidth: 0, borderColor: '#DDE0E3', alignSelf: 'center' },
  ball: { position: 'absolute', alignSelf: 'center', backgroundColor: '#EEEFF0', borderRadius: 30, padding: 8 },
  card: { backgroundColor: 'white', borderRadius: 19, overflow: 'hidden', borderWidth: 1, borderColor: colors.border, marginBottom: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  name: { color: colors.dark, fontWeight: '800', fontSize: 17, flex: 1 },
  arrow: { color: colors.green, fontSize: 23 },
  sub: { color: colors.muted, marginTop: 6, fontSize: 13 },
  price: { color: colors.green, fontWeight: '700', fontSize: 14 },
  tag: { color: colors.green, backgroundColor: '#E9EAEB', overflow: 'hidden', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 20, fontSize: 11, fontWeight: '700' },
});

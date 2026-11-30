import React, { useRef, useState } from 'react';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Alert, PermissionsAndroid, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Venue } from '../data/venues';
import { useColors } from './UI';
import { usePreferences } from '../state/Preferences';

const nightMap = [
  { elementType: 'geometry', stylers: [{ color: '#202126' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#bcbab5' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#202126' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#35363b' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#16181b' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
];

function MapButtons({ map, locate }: { map: React.RefObject<MapView | null>; locate: () => void }) {
  const zoom = async (step: number) => {
    const camera = await map.current?.getCamera();
    if (camera) map.current?.animateCamera({ zoom: Math.max(3, Math.min(19, (camera.zoom ?? 11) + step)) }, { duration: 250 });
  };
  return <View style={{ position: 'absolute', right: 12, top: 14, gap: 8 }}>
    {([['⌾', locate, 'Joylashuvim'], ['+', () => zoom(1), 'Yaqinlashtirish'], ['−', () => zoom(-1), 'Uzoqlashtirish']] as const).map(([label, onPress, name]) =>
      <Pressable key={name} accessibilityRole="button" accessibilityLabel={name} onPress={onPress} style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#D8D6D2', alignItems: 'center', justifyContent: 'center', elevation: 3 }}><Text style={{ fontSize: 25, color: '#222428', lineHeight: 29 }}>{label}</Text></Pressable>)}
  </View>;
}

function useLocate(map: React.RefObject<MapView | null>, onLocated?: (lat: number, lng: number) => void) {
  const [enabled, setEnabled] = useState(false);
  const pending = useRef(false);
  const request = async () => {
    if (Platform.OS !== 'android') return Alert.alert('Joylashuv', 'Joylashuv tugmasi Android sinovida ishlaydi.');
    try {
      const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
      if (result !== PermissionsAndroid.RESULTS.GRANTED) return Alert.alert('Joylashuv', 'Ruxsat berilmadi.');
      pending.current = true; setEnabled(true);
    } catch { Alert.alert('Joylashuv', 'Joylashuvni aniqlab bo‘lmadi.'); }
  };
  const onLocation = (event: { nativeEvent: { coordinate?: { latitude: number; longitude: number } } }) => {
    if (!pending.current || !event.nativeEvent.coordinate) return;
    pending.current = false;
    const { latitude, longitude } = event.nativeEvent.coordinate;
    map.current?.animateCamera({ center: { latitude, longitude }, zoom: 14 }, { duration: 350 });
    onLocated?.(latitude, longitude);
  };
  return { enabled, request, onLocation };
}

export function MapPanel({ venues, selectedId, onSelect }: { venues: Venue[]; selectedId: string | null; onSelect: (id: string) => void }) {
  const colors = useColors();
  const { theme } = usePreferences();
  const map = useRef<MapView>(null);
  const location = useLocate(map);
  return <View style={{ flex: 1 }}><MapView ref={map} style={StyleSheet.absoluteFill} provider={PROVIDER_GOOGLE} customMapStyle={theme === 'dark' ? [...nightMap] : undefined}
    initialRegion={{ latitude: 40.9983, longitude: 71.6726, latitudeDelta: 0.105, longitudeDelta: 0.105 }}
    showsCompass showsScale showsUserLocation={location.enabled} onUserLocationChange={location.onLocation} zoomControlEnabled={false}>
    {venues.map(venue => <Marker key={venue.id} coordinate={{ latitude: venue.latitude, longitude: venue.longitude }}
      title={venue.name} description={venue.district} onPress={() => onSelect(venue.id)}><View style={{ backgroundColor: selectedId === venue.id ? '#737478' : colors.green, borderColor: 'white', borderWidth: 2, borderRadius: 21, width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 19 }}>⚽</Text></View></Marker>)}
  </MapView><MapButtons map={map} locate={location.request} /></View>;
}

export function PinPicker({ latitude, longitude, onChange }: { latitude: number; longitude: number; onChange: (latitude: number, longitude: number) => void }) {
  const { theme } = usePreferences();
  const map = useRef<MapView>(null);
  const location = useLocate(map, onChange);
  return <View style={{ height: 250, overflow: 'hidden', borderRadius: 18 }}>
    <MapView ref={map} style={StyleSheet.absoluteFill} provider={PROVIDER_GOOGLE} customMapStyle={theme === 'dark' ? [...nightMap] : undefined}
      initialRegion={{ latitude: 40.9983, longitude: 71.6726, latitudeDelta: 0.11, longitudeDelta: 0.11 }}
      showsUserLocation={location.enabled} onUserLocationChange={location.onLocation} zoomControlEnabled={false}
      onPress={e => onChange(e.nativeEvent.coordinate.latitude, e.nativeEvent.coordinate.longitude)}>
      <Marker coordinate={{ latitude, longitude }} draggable onDragEnd={e => onChange(e.nativeEvent.coordinate.latitude, e.nativeEvent.coordinate.longitude)} />
    </MapView>
    <MapButtons map={map} locate={location.request} />
  </View>;
}

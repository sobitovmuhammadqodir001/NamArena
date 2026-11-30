import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from './UI';
import { usePreferences } from '../state/Preferences';

export function BottomNav({ active }: { active: 'map' | 'bookings' | 'profile' }) {
  const colors = useColors();
  const { t } = usePreferences();
  const insets = useSafeAreaInsets();
  const icon = (kind: 'map' | 'bookings' | 'profile', color: string) => <View style={{ width: 25, height: 25, alignItems: 'center', justifyContent: 'center' }}>
    {kind === 'map' ? <View style={{ width: 17, height: 17, borderWidth: 2, borderColor: color, borderTopLeftRadius: 9, borderTopRightRadius: 9, borderBottomRightRadius: 9, transform: [{ rotate: '-45deg' }], alignItems: 'center', justifyContent: 'center' }}><View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: color }} /></View> :
      kind === 'bookings' ? <View style={{ width: 20, height: 20, borderWidth: 2, borderColor: color, borderRadius: 4, padding: 3, gap: 3 }}><View style={{ height: 2, backgroundColor: color, width: 10 }} /><View style={{ height: 2, backgroundColor: color, width: 10 }} /></View> :
        <View style={{ width: 23, height: 23, alignItems: 'center', justifyContent: 'flex-end' }}><View style={{ width: 9, height: 9, borderRadius: 5, borderWidth: 2, borderColor: color, position: 'absolute', top: 0 }} /><View style={{ width: 21, height: 10, borderWidth: 2, borderColor: color, borderTopLeftRadius: 11, borderTopRightRadius: 11, borderBottomWidth: 0 }} /></View>}
  </View>;
  const nav = (kind: 'map' | 'bookings' | 'profile', path: '/' | '/bookings' | '/profile') => <Pressable accessibilityRole="tab" accessibilityState={{ selected: active === kind }} onPress={() => router.replace(path)} style={{ alignItems: 'center', flex: 1, gap: 5, paddingVertical: 4 }}>
    {icon(kind, active === kind ? colors.green : colors.muted)}
    <Text style={{ fontSize: 13, fontWeight: active === kind ? '800' : '600', color: active === kind ? colors.green : colors.muted }}>{t(kind)}</Text>
  </Pressable>;
  return <View style={{ backgroundColor: colors.card, borderTopWidth: 1, borderColor: colors.border, paddingBottom: Math.max(insets.bottom, 10), paddingTop: 9, flexDirection: 'row', alignItems: 'center' }}>
    {nav('map', '/')}{nav('bookings', '/bookings')}{nav('profile', '/profile')}
  </View>;
}

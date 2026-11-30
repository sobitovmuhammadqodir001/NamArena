import React from 'react';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Alert, Image, Linking, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomNav } from '../components/BottomNav';
import { useColors } from '../components/UI';
import { ADMIN_URL } from '../data/api';
import { useAccount } from '../state/Account';
import { Language, Theme, usePreferences } from '../state/Preferences';

export default function Profile() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { language, setLanguage, theme, setTheme, t } = usePreferences();
  const { user, busy, error, signIn, signOut } = useAccount();
  const available = /^\d+-[a-z0-9]+\.apps\.googleusercontent\.com$/i.test(process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '') && Platform.OS !== 'web' && !Constants.expoGoConfig;
  const option = (label: string, selected: boolean, onPress: () => void) => <Pressable key={label} onPress={onPress} style={{ paddingHorizontal: 13, paddingVertical: 10, borderRadius: 12, backgroundColor: selected ? colors.green : colors.cream, borderWidth: 1, borderColor: colors.border }}><Text style={{ fontWeight: '800', color: selected ? colors.buttonText : colors.dark }}>{label}</Text></Pressable>;
  return <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: colors.cream }}>
    <ScrollView contentContainerStyle={{ padding: 20, flexGrow: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Text style={{ color: colors.dark, fontWeight: '900', fontSize: 28 }}>{t('profile')}</Text><View style={{ flexDirection: 'row', gap: 5 }}>{(['uz', 'ru', 'en'] as Language[]).map(code => option(code.toUpperCase(), language === code, () => setLanguage(code)))}</View></View>
      <View style={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 20, padding: 20, marginTop: 24 }}>
        {user ? <><View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>{user.picture ? <Image source={{ uri: user.picture }} style={{ width: 58, height: 58, borderRadius: 29 }} /> : <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: colors.green }} />}<View style={{ flex: 1 }}><Text style={{ color: colors.dark, fontWeight: '800', fontSize: 19 }}>{user.name}</Text><Text style={{ color: colors.muted, marginTop: 4 }}>{user.email}</Text></View></View><Pressable onPress={() => signOut().catch(() => Alert.alert('Error'))} style={{ marginTop: 20 }}><Text style={{ color: colors.green, fontWeight: '800' }}>{t('signOut')}</Text></Pressable></> : <><Text style={{ color: colors.dark, fontSize: 17, fontWeight: '800' }}>NamArena</Text><Text style={{ color: colors.muted, marginTop: 8, lineHeight: 21 }}>{t('accountPrompt')}</Text><Pressable disabled={!available || busy} onPress={signIn} style={{ backgroundColor: colors.green, borderRadius: 13, padding: 15, marginTop: 18, opacity: available && !busy ? 1 : 0.5 }}><Text style={{ color: colors.buttonText, textAlign: 'center', fontWeight: '800' }}>{t('googleSignIn')}</Text></Pressable>{!available && <Text style={{ color: colors.muted, marginTop: 10, fontSize: 12 }}>{t('googleSetup')}</Text>}{error && <Text accessibilityRole="alert" style={{ color: '#B23B3B', marginTop: 10, fontSize: 14 }}>{t('signInError')}</Text>}</>}
      </View>
      <Text style={{ color: colors.dark, fontSize: 20, fontWeight: '800', marginTop: 32 }}>{t('settings')}</Text>
      <Pressable onPress={() => router.push('/submit')} style={{ backgroundColor: colors.green, borderRadius: 18, padding: 18, marginTop: 17, flexDirection: 'row', alignItems: 'center', gap: 13 }}><Text style={{ color: colors.buttonText, fontSize: 25, fontWeight: '800' }}>＋</Text><Text style={{ color: colors.buttonText, fontSize: 17, fontWeight: '800' }}>{t('add')}</Text></Pressable>
      <Pressable onPress={() => Linking.openURL(ADMIN_URL)} style={{ paddingVertical: 17 }}><Text style={{ color: colors.green, fontSize: 16, fontWeight: '700' }}>{t('admin')} ↗</Text></Pressable>
      <View style={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 20, padding: 18, marginTop: 12 }}><Text style={{ color: colors.dark, fontWeight: '700', marginBottom: 12 }}>{t('appearance')}</Text><View style={{ flexDirection: 'row', gap: 8 }}>{(['light', 'dark'] as Theme[]).map(value => option(t(value), theme === value, () => setTheme(value)))}</View></View>
      <View style={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 20, padding: 18, marginTop: 14 }}>
        {([['support', '/support'], ['privacy', '/privacy'], ['terms', '/terms']] as const).map(([label, path]) => <Pressable key={path} onPress={() => router.push(path)} style={{ paddingVertical: 14, borderBottomWidth: path === '/terms' ? 0 : 1, borderBottomColor: colors.border }}><Text style={{ color: colors.dark, fontSize: 16, fontWeight: '700' }}>{t(label)}  ›</Text></Pressable>)}
      </View>
    </ScrollView><BottomNav active="profile" />
  </View>;
}

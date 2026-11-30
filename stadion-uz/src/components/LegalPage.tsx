import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { legal } from '../data/legal';
import { useColors } from './UI';
import { usePreferences } from '../state/Preferences';

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const { language, t } = usePreferences();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const content = legal[language][type];
  return <View style={{ flex: 1, backgroundColor: colors.cream, paddingTop: insets.top }}>
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 36 }}>
      <Pressable onPress={() => router.back()}><Text style={{ color: colors.dark, fontSize: 17 }}>‹  {t('back')}</Text></Pressable>
      <Text style={{ color: colors.dark, fontSize: 30, fontWeight: '900', marginTop: 26 }}>{content.title}</Text>
      <Text style={{ color: colors.muted, marginTop: 8 }}>{content.date}</Text>
      {content.sections.map(section => <View key={section.heading} style={{ marginTop: 26 }}><Text style={{ color: colors.dark, fontWeight: '800', fontSize: 19, marginBottom: 8 }}>{section.heading}</Text><Text style={{ color: colors.muted, fontSize: 16, lineHeight: 25 }}>{section.text}</Text></View>)}
    </ScrollView>
  </View>;
}

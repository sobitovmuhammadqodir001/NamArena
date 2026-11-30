import React, { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '../components/UI';
import { SUPPORT_API_URL, api } from '../data/api';
import { Language, usePreferences } from '../state/Preferences';

const copy = {
  uz: { title: 'Yordam', intro: 'Savolingiz yoki muammoingizni yozing.', name: 'Ismingiz', email: 'Email manzil', category: 'Mavzu', subject: 'Qisqa sarlavha', message: 'Xabar', consent: 'Maxfiylik siyosatiga roziman', privacy: 'Maxfiylik siyosati', terms: 'Foydalanish shartlari', send: 'Yuborish', draft: 'Emailda tayyorlash', invalid: 'Ism, to‘g‘ri email, sarlavha (4+) va xabarni (10+) kiriting hamda rozilikni belgilang.', saved: 'Murojaat saqlandi', telegram: 'Telegramga xabar yuborildi.', pending: 'Telegramga xabar yetkazilmadi; murojaat serverda saqlandi.', fail: 'Serverga yuborilmadi. Internetni tekshiring yoki qayta urinib ko‘ring.', draftInfo: 'Server ulanmagan. Email dasturida xatni o‘zingiz yuborishingiz kerak.', openFail: 'Email dasturini ochib bo‘lmadi. sobitovmuhammadqodir001@gmail.com manziliga yozing.' },
  ru: { title: 'Поддержка', intro: 'Опишите вопрос или проблему.', name: 'Имя', email: 'Email', category: 'Тема', subject: 'Краткий заголовок', message: 'Сообщение', consent: 'Согласен с политикой конфиденциальности', privacy: 'Политика конфиденциальности', terms: 'Условия использования', send: 'Отправить', draft: 'Подготовить письмо', invalid: 'Введите имя, корректный email, заголовок (4+) и сообщение (10+); примите политику.', saved: 'Обращение сохранено', telegram: 'Уведомление отправлено в Telegram.', pending: 'Уведомление Telegram не доставлено; обращение сохранено у администратора.', fail: 'Не удалось отправить на сервер. Проверьте соединение.', draftInfo: 'Сервер не подключён. Письмо нужно отправить вручную в почтовом приложении.', openFail: 'Не удалось открыть почту. Напишите на sobitovmuhammadqodir001@gmail.com.' },
  en: { title: 'Support', intro: 'Describe your question or issue.', name: 'Name', email: 'Email', category: 'Category', subject: 'Short subject', message: 'Message', consent: 'I agree to the privacy policy', privacy: 'Privacy policy', terms: 'Terms of use', send: 'Send request', draft: 'Prepare email', invalid: 'Enter your name, valid email, subject (4+) and message (10+), then accept the policy.', saved: 'Request saved', telegram: 'Telegram notification sent.', pending: 'Telegram notification failed; the request is saved for the admin.', fail: 'Could not send to the server. Check your connection.', draftInfo: 'Server is not connected. You must send the draft in your email app.', openFail: 'Could not open the email app. Write to sobitovmuhammadqodir001@gmail.com.' },
} as const;

export default function Support() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { language, t } = usePreferences();
  const c = copy[language as Language];
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('Savol');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const field = (label: string, value: string, onChangeText: (value: string) => void, options: object = {}) => <View style={{ marginBottom: 16 }}><Text style={{ color: colors.dark, fontWeight: '700', marginBottom: 7 }}>{label} *</Text><TextInput value={value} onChangeText={onChangeText} placeholder={label} placeholderTextColor={colors.muted} style={{ backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 12, paddingHorizontal: 15, paddingVertical: 12, color: colors.dark, fontSize: 16 }} {...options} /></View>;
  const send = async () => {
    if (busy) return;
    if (name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(email.trim()) || subject.trim().length < 4 || message.trim().length < 10 || !consent) { Alert.alert(c.title, c.invalid); return; }
    setBusy(true);
    try {
      if (SUPPORT_API_URL) {
        const result = await api.support({ name: name.trim(), email: email.trim(), category, subject: subject.trim(), message: message.trim(), consent });
        Alert.alert(`${c.saved} #${result.id}`, result.notifications.telegram ? c.telegram : c.pending);
        setSubject(''); setMessage('');
      } else {
        const body = `Ism: ${name.trim()}\nEmail: ${email.trim()}\nMavzu: ${category}\n\n${message.trim()}`;
        await Linking.openURL(`mailto:sobitovmuhammadqodir001@gmail.com?subject=${encodeURIComponent(`NamArena: ${subject.trim()}`)}&body=${encodeURIComponent(body)}`);
        Alert.alert(c.title, c.draftInfo);
      }
    } catch { Alert.alert(c.title, SUPPORT_API_URL ? c.fail : c.openFail); }
    finally { setBusy(false); }
  };
  return <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: colors.cream }}>
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 32 }} keyboardShouldPersistTaps="handled">
      <Pressable onPress={() => router.back()} accessibilityRole="button"><Text style={{ color: colors.dark, fontSize: 17 }}>‹  {t('back')}</Text></Pressable>
      <Text style={{ color: colors.dark, fontSize: 30, fontWeight: '900', marginTop: 24 }}>{c.title}</Text>
      <Text style={{ color: colors.muted, marginTop: 8, marginBottom: 24 }}>{c.intro}</Text>
      {!SUPPORT_API_URL && <Text style={{ color: colors.muted, marginBottom: 20 }}>{c.draftInfo}</Text>}
      {field(c.name, name, setName, { autoComplete: 'name', maxLength: 100 })}
      {field(c.email, email, setEmail, { keyboardType: 'email-address', autoCapitalize: 'none', autoComplete: 'email', maxLength: 254 })}
      <Text style={{ color: colors.dark, fontWeight: '700', marginBottom: 7 }}>{c.category}</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
        {['Savol', 'Ilova', 'Maydon'].map(value => <Pressable key={value} onPress={() => setCategory(value)} style={{ padding: 10, borderRadius: 10, borderColor: colors.border, borderWidth: 1, backgroundColor: category === value ? colors.green : colors.card }}><Text style={{ color: category === value ? colors.buttonText : colors.dark }}>{value}</Text></Pressable>)}
      </View>
      {field(c.subject, subject, setSubject, { maxLength: 120 })}
      {field(c.message, message, setMessage, { multiline: true, textAlignVertical: 'top', maxLength: SUPPORT_API_URL ? 2500 : 1500, style: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 12, paddingHorizontal: 15, paddingVertical: 12, color: colors.dark, fontSize: 16, minHeight: 130 } })}
      <Pressable onPress={() => setConsent(!consent)} accessibilityRole="checkbox" accessibilityState={{ checked: consent }} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 16 }}><Text style={{ color: colors.dark, fontSize: 24 }}>{consent ? '☑' : '☐'}</Text><Text style={{ color: colors.dark, flex: 1 }}>{c.consent}</Text></Pressable>
      <Pressable onPress={() => router.push('/privacy')}><Text style={{ color: colors.dark, textDecorationLine: 'underline', paddingVertical: 8 }}>{c.privacy}</Text></Pressable>
      <Pressable onPress={() => router.push('/terms')}><Text style={{ color: colors.dark, textDecorationLine: 'underline', paddingVertical: 8 }}>{c.terms}</Text></Pressable>
      <Pressable disabled={busy} onPress={send} style={{ backgroundColor: colors.green, borderRadius: 14, padding: 17, marginTop: 20, opacity: busy ? .5 : 1 }}><Text style={{ color: colors.buttonText, textAlign: 'center', fontWeight: '800' }}>{busy ? '…' : SUPPORT_API_URL ? c.send : c.draft}</Text></Pressable>
    </ScrollView>
  </View>;
}

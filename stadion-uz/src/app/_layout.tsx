import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { BookingsProvider } from '../state/Bookings';
import { VenuesProvider } from '../state/Venues';
import { colors } from '../components/UI';
import { PreferencesProvider, usePreferences } from '../state/Preferences';
import { AccountProvider } from '../state/Account';

function Screens() {
  const { theme } = usePreferences();
  return <><StatusBar style={theme === 'dark' ? 'light' : 'dark'} /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme === 'dark' ? '#121316' : colors.cream } }} /></>;
}
export default function Layout() {
  return <PreferencesProvider><AccountProvider><VenuesProvider><BookingsProvider><Screens /></BookingsProvider></VenuesProvider></AccountProvider></PreferencesProvider>;
}

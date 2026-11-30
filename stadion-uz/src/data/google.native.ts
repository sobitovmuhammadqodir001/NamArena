import { TurboModuleRegistry } from 'react-native';

export async function signInWithGoogle(): Promise<string | null> {
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  if (!webClientId) throw new Error('Google OAuth web client ID is missing');
  if (!TurboModuleRegistry.get('RNGoogleSignin')) throw new Error('This build does not contain Google Sign-In. Rebuild the Android app.');
  const { GoogleSignin } = await import('@react-native-google-signin/google-signin');
  GoogleSignin.configure({ webClientId });
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const result = await GoogleSignin.signIn();
  if (result.type !== 'success') return null;
  if (!result.data.idToken) throw new Error('Google ID token was not returned. Check the Web OAuth client ID.');
  return result.data.idToken;
}

export async function googleSignOut() {
  try { const { GoogleSignin } = await import('@react-native-google-signin/google-signin'); await GoogleSignin.signOut(); } catch { }
}

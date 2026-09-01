import React from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppLock } from '../context/AppLockContext';
import { useAppTheme } from '../context/ThemeContext';

export default function AppLockGate({ children }: { children: React.ReactNode }) {
  const { ready, enabled, isLocked, authenticate } = useAppLock();
  const { palette } = useAppTheme();
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const autoPromptedRef = React.useRef(false);

  const handleAuthenticate = React.useCallback(async () => {
    setSubmitting(true);
    try {
      const ok = await authenticate();

      if (!ok) {
        setError('Authentication was not completed.');
        return;
      }

      setError(null);
    } catch (authError) {
      const message = authError instanceof Error ? authError.message : 'Unable to authenticate with device security.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }, [authenticate]);

  React.useEffect(() => {
    if (!enabled || !isLocked) {
      autoPromptedRef.current = false;
      return;
    }

    if (ready && !submitting && !autoPromptedRef.current) {
      autoPromptedRef.current = true;
      void handleAuthenticate();
    }
  }, [enabled, handleAuthenticate, isLocked, ready, submitting]);

  if (!ready) {
    return (
      <SafeAreaView style={[styles.loadingContainer, { backgroundColor: palette.background }]}>
        <ActivityIndicator color="#7C5CFF" />
      </SafeAreaView>
    );
  }

  if (!enabled || !isLocked) {
    return <>{children}</>;
  }

  return (
    <SafeAreaView style={[styles.lockContainer, { backgroundColor: palette.background }]}>
      <View style={[styles.lockCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Text style={[styles.title, { color: palette.text }]}>App Locked</Text>
        <Text style={[styles.subtitle, { color: palette.mutedText }]}>Use fingerprint, face recognition, or your device PIN/password.</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <TouchableOpacity style={styles.button} onPress={() => void handleAuthenticate()} disabled={submitting}>
          <Text style={styles.buttonText}>{submitting ? 'Authenticating...' : 'Unlock with device security'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  lockContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  lockCard: {
    width: '100%',
    maxWidth: 360,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
  },
  title: { fontSize: 24, fontWeight: '800' },
  subtitle: { marginTop: 8, fontSize: 13, lineHeight: 18 },
  error: { color: '#FF6B6B', marginTop: 8, fontSize: 12 },
  button: { marginTop: 16, backgroundColor: '#7C5CFF', borderRadius: 14, paddingVertical: 13, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});
import React from 'react';
import { ActivityIndicator, FlatList, Platform, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import Header from '../components/Header';
import AppCard from '../components/AppCard';
import { useInstalledApps } from '../context/InstalledAppsContext';

export default function AppsScreen() {
  const { installedApps, loading, error, isAppVisible, setAppVisible } = useInstalledApps();

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Apps" />
      <View style={styles.intro}>
        <Text style={styles.subtitle}>
          {Platform.OS === 'android'
            ? 'Showing the launchable apps installed on this device.'
            : 'Installed app enumeration is only available on Android.'}
        </Text>
      </View>

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color="#7C5CFF" />
          <Text style={styles.loadingText}>Loading installed apps...</Text>
        </View>
      ) : null}

      {!loading && error ? <Text style={styles.error}>{error}</Text> : null}

      {!loading ? (
        <FlatList
          data={installedApps}
          keyExtractor={(app) => app.id}
          contentContainerStyle={installedApps.length === 0 ? styles.emptyList : styles.list}
          renderItem={({ item }) => (
            <AppCard
              app={item}
              large
              enabled={isAppVisible(item.id)}
              onToggle={(value) => setAppVisible(item.id, value)}
            />
          )}
          ListEmptyComponent={<Text style={styles.emptyState}>No apps were returned by the device.</Text>}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07070b' },
  intro: { paddingHorizontal: 16, paddingTop: 8 },
  subtitle: { color: '#9aa0b4', fontSize: 12, lineHeight: 18 },
  loading: { padding: 16, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: '#9aa0b4', fontSize: 13 },
  error: { color: '#FF6B6B', paddingHorizontal: 16, paddingTop: 8 },
  list: { paddingVertical: 16, paddingBottom: 32 },
  emptyList: { flexGrow: 1, justifyContent: 'center', padding: 16 },
  emptyState: { color: '#9aa0b4', textAlign: 'center' },
});

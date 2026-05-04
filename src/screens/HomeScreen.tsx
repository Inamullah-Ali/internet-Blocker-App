import React from 'react';
import { FlatList, StyleSheet, Text, SafeAreaView, View } from 'react-native';
import Header from '../components/Header';
import StatsCard from '../components/StatsCard';
import AppCard from '../components/AppCard';
import FloatingAction from '../components/FloatingAction';
import { useInstalledApps } from '../context/InstalledAppsContext';

export default function HomeScreen() {
  const { visibleApps, loading, error, isAppVisible, setAppVisible } = useInstalledApps();

  return (
    <SafeAreaView style={styles.container}>
      <Header title="NetGuard" />
      <View style={styles.statsRow}>
        <StatsCard label="Blocked" value={12} color="#FF6B6B" />
        <StatsCard label="Active" value={7} color="#7C5CFF" />
        <StatsCard label="Daily min" value={'1h 24m'} color="#4DD0E1" />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Installed Apps</Text>
        <Text style={styles.sectionSub}>Apps toggled on in the Apps tab</Text>
      </View>

      {!loading && error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={visibleApps}
        keyExtractor={(item) => item.id}
        contentContainerStyle={visibleApps.length === 0 ? styles.emptyList : styles.list}
        renderItem={({ item }) => (
          <AppCard
            app={item}
            enabled={isAppVisible(item.id)}
            showToggle
            onToggle={(value) => setAppVisible(item.id, value)}
          />
        )}
        ListEmptyComponent={<Text style={styles.emptyState}>No installed apps are enabled right now.</Text>}
      />

      <FloatingAction />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07070b' },
  statsRow: { flexDirection: 'row', padding: 16, justifyContent: 'space-between' },
  sectionHeader: { paddingHorizontal: 16, paddingTop: 8 },
  sectionTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  sectionSub: { color: '#9aa0b4', fontSize: 12 },
  error: { color: '#FF6B6B', paddingHorizontal: 16, paddingTop: 8 },
  list: { paddingBottom: 120 },
  emptyList: { flexGrow: 1, justifyContent: 'center', paddingBottom: 120 },
  emptyState: { color: '#9aa0b4', textAlign: 'center', paddingHorizontal: 16 },
});

import React from 'react';
import { FlatList, StyleSheet, Text, SafeAreaView, View } from 'react-native';
import Header from '../components/Header';
import StatsCard from '../components/StatsCard';
import AppCard from '../components/AppCard';
import FloatingAction from '../components/FloatingAction';
import { useInstalledApps } from '../context/InstalledAppsContext';
import { useAppTheme } from '../context/ThemeContext';

export default function HomeScreen() {
  const { installedApps, visibleApps, loading, error, isAppVisible, setAppVisible } = useInstalledApps();
  const { palette } = useAppTheme();
  const blockedAppsCount = visibleApps.length;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.background }]}>
      <Header title="NetGuard" />
      <View style={styles.statsRow}>
        <StatsCard label="Blocked" value={blockedAppsCount} color="#FF6B6B" />
        <StatsCard label="Active" value={installedApps.length} color="#7C5CFF" />
        <StatsCard label="Daily min" value={'00:00'} color="#4DD0E1" />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: palette.text }]}>Block's App From Internet</Text>
        <Text style={[styles.sectionSub, { color: palette.mutedText }]}>
          Blocked {blockedAppsCount} {blockedAppsCount === 1 ? 'app is' : 'apps are'} from accessing the internet
        </Text>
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
        ListEmptyComponent={<Text style={[styles.emptyState, { color: palette.mutedText }]}>No installed apps are enabled right now.</Text>}
      />
      <View style={{ position: 'absolute', right: 0, bottom: 50, left: 0, alignItems: 'center' }} pointerEvents="box-none">
            <FloatingAction />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statsRow: { flexDirection: 'row', padding: 16, justifyContent: 'space-between' },
  sectionHeader: { paddingHorizontal: 16, paddingTop: 8 },
  sectionTitle: { fontSize: 20, fontWeight: '700' },
  sectionSub: { fontSize: 12 },
  error: { color: '#FF6B6B', paddingHorizontal: 16, paddingTop: 8 },
  list: { paddingBottom: 120 },
  emptyList: { flexGrow: 1, justifyContent: 'center', paddingBottom: 120 },
  emptyState: { textAlign: 'center', paddingHorizontal: 16 },
});

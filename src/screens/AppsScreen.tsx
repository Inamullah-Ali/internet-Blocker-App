import React from 'react';
import { ActivityIndicator, FlatList, Platform, RefreshControl, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native';
import Header from '../components/Header';
import AppCard from '../components/AppCard';
import { useInstalledApps } from '../context/InstalledAppsContext';
import { useAppTheme } from '../context/ThemeContext';

export default function AppsScreen() {
  const { installedApps, loading, error, isAppVisible, setAppVisible, reloadApps } = useInstalledApps();
  const { palette } = useAppTheme();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [refreshing, setRefreshing] = React.useState(false);

  const handleRefresh = React.useCallback(async () => {
    setRefreshing(true);
    try {
      await reloadApps();
    } finally {
      setRefreshing(false);
    }
  }, [reloadApps]);

  const filteredApps = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) {
      return installedApps;
    }

    return installedApps.filter((app) => {
      return [app.name, app.packageName, app.subtitle]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query));
    });
  }, [installedApps, searchQuery]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.background }]}>
      <Header title="Apps" />
      <View style={styles.intro}>
        <Text style={[styles.subtitle, { color: palette.mutedText }]}>
          {Platform.OS === 'android'
            ? 'Installed on this device apps are listed here. Toggle them on to allow internet access, or off to block them.'
            : 'Installed app enumeration is only available on Android.'}
        </Text>
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search apps"
          placeholderTextColor={palette.mutedText}
          style={[styles.searchInput, { color: palette.text, backgroundColor: palette.surface, borderColor: palette.border }]}
          autoCorrect={false}
          autoCapitalize="none"
          clearButtonMode="while-editing"
        />
      </View>

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color="#7C5CFF" />
          <Text style={[styles.loadingText, { color: palette.mutedText }]}>Loading installed apps...</Text>
        </View>
      ) : null}

      {!loading && error ? <Text style={styles.error}>{error}</Text> : null}

      {!loading ? (
        <FlatList
          data={filteredApps}
          keyExtractor={(app) => app.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#7C5CFF"
              colors={["#7C5CFF"]}
              progressBackgroundColor={palette.surface}
            />
          }
          contentContainerStyle={filteredApps.length === 0 ? styles.emptyList : styles.list}
          renderItem={({ item }) => (
            <AppCard
              app={item}
              large
              enabled={isAppVisible(item.id)}
              onToggle={(value) => setAppVisible(item.id, value)}
            />
          )}
          ListEmptyComponent={
            <Text style={[styles.emptyState, { color: palette.mutedText }]}>
              {searchQuery.trim() ? 'No apps match your search.' : 'No apps were returned by the device.'}
            </Text>
          }
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  intro: { paddingHorizontal: 16, paddingTop: 8 },
  subtitle: { fontSize: 12, lineHeight: 18 },
  searchInput: {
    marginTop: 12,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    borderWidth: 1,
  },
  loading: { padding: 16, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { fontSize: 13 },
  error: { color: '#FF6B6B', paddingHorizontal: 16, paddingTop: 8 },
  list: { paddingVertical: 16, paddingBottom: 32 },
  emptyList: { flexGrow: 1, justifyContent: 'center', padding: 16 },
  emptyState: { textAlign: 'center' },
});

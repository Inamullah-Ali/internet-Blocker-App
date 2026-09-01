import React from 'react';
import { ActivityIndicator, FlatList, Platform, RefreshControl, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Header from '../components/Header';
import AppCard from '../components/AppCard';
import { useInstalledApps } from '../context/InstalledAppsContext';
import { useAppTheme } from '../context/ThemeContext';

export default function AppsScreen() {
  const { installedApps, loading, error, isAppVisible, setAppVisible, reloadApps, activeMode } = useInstalledApps();
  const { palette } = useAppTheme();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [refreshing, setRefreshing] = React.useState(false);
  const [filterType, setFilterType] = React.useState<'all' | 'installed' | 'system'>('all');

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

    // First filter by selector type
    let base = installedApps;
    if (filterType === 'installed') {
      base = installedApps.filter((a) => !a.systemApp);
    } else if (filterType === 'system') {
      base = installedApps.filter((a) => Boolean(a.systemApp));
    }

    if (!query) return base;

    return base.filter((app) => {
      return [app.name, app.packageName, app.subtitle]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query));
    });
  }, [installedApps, searchQuery, filterType]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.background }]}>
      <Header title="Apps" />
      <View style={styles.intro}>
        <View>
        <Text style={[styles.subtitle, { color: palette.mutedText }]}>
          {Platform.OS === 'android'
            ? 'Installed Apps'
            : 'Installed app enumeration is only available on Android.'}
        </Text>
        <Text style={[styles.modeHint, { color: palette.mutedText }]}>Editing {activeMode} mode allowlist</Text>

        <View style={styles.selectorRow}>
          <TouchableOpacity
            style={[styles.selectorButton, filterType === 'all' && { borderColor: palette.border, backgroundColor: palette.surface }]}
            onPress={() => setFilterType('all')}
          >
            <Text style={[styles.selectorText, { color: palette.text }]}>All  {filteredApps.length}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.selectorButton, filterType === 'installed' && { borderColor: palette.border, backgroundColor: palette.surface }]}
            onPress={() => setFilterType('installed')}
          >
            <Text style={[styles.selectorText, { color: palette.text }]}>Installed  {installedApps.filter((a) => !a.systemApp).length}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.selectorButton, filterType === 'system' && { borderColor: palette.border, backgroundColor: palette.surface }]}
            onPress={() => setFilterType('system')}
          >
            <Text style={[styles.selectorText, { color: palette.text }]}>System  {installedApps.filter((a) => a.systemApp).length}</Text>
          </TouchableOpacity>
        </View>

        </View>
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
  modeHint: { marginTop: 4, fontSize: 12 },
  selectorRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  selectorButton: { paddingVertical: 3, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: 'transparent' },
  selectorText: { fontSize: 13 },
  loading: { padding: 16, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { fontSize: 13 },
  error: { color: '#FF6B6B', paddingHorizontal: 16, paddingTop: 8 },
  list: { paddingVertical: 16, paddingBottom: 32 },
  emptyList: { flexGrow: 1, justifyContent: 'center', padding: 16 },
  emptyState: { textAlign: 'center' },
});

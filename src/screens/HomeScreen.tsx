import React from 'react';
import { Alert, FlatList, Image, Modal, StyleSheet, Switch, Text, SafeAreaView, TouchableOpacity, View } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import Header from '../components/Header';
import StatsCard from '../components/StatsCard';
import AppCard from '../components/AppCard';
import FloatingAction from '../components/FloatingAction';
import { useInstalledApps } from '../context/InstalledAppsContext';
import { useAppTheme } from '../context/ThemeContext';

function getIconUri(icon?: string) {
  if (!icon) {
    return undefined;
  }

  const trimmed = icon.trim();

  if (!trimmed) {
    return undefined;
  }

  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('file://') ||
    trimmed.startsWith('content://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://')
  ) {
    return trimmed;
  }

  return `data:image/png;base64,${trimmed}`;
}

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

type ProfileMode = 'gaming' | 'study' | 'work';

function isTrackedMode(mode: string): mode is ProfileMode {
  return mode === 'gaming' || mode === 'study' || mode === 'work';
}

function formatDuration(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export default function HomeScreen() {
  const { installedApps, loading, error, activeMode, setActiveMode, getAppsForMode, removeAppFromMode, isAppVisible, setAppVisible, saveModeApps } = useInstalledApps();
  const { palette } = useAppTheme();
  const [selectedMode, setSelectedMode] = React.useState(activeMode);
  const [pickerVisible, setPickerVisible] = React.useState(false);
  const [pickerSaving, setPickerSaving] = React.useState(false);
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());
  const [modeTotals, setModeTotals] = React.useState<Record<ProfileMode, number>>({
    gaming: 0,
    study: 0,
    work: 0,
  });
  const [timerTick, setTimerTick] = React.useState(0);
  const modeStartRef = React.useRef<Record<ProfileMode, number | null>>({
    gaming: null,
    study: null,
    work: null,
  });
  const previousActiveModeRef = React.useRef(activeMode);

  React.useEffect(() => {
    const now = Date.now();
    const previousMode = previousActiveModeRef.current;

    if (isTrackedMode(previousMode) && previousMode !== activeMode) {
      const startedAt = modeStartRef.current[previousMode];
      if (startedAt) {
        const elapsed = Math.floor((now - startedAt) / 1000);
        if (elapsed > 0) {
          setModeTotals((current) => ({
            ...current,
            [previousMode]: current[previousMode] + elapsed,
          }));
        }
      }

      modeStartRef.current[previousMode] = null;
    }

    if (isTrackedMode(activeMode) && !modeStartRef.current[activeMode]) {
      modeStartRef.current[activeMode] = now;
    }

    previousActiveModeRef.current = activeMode;
  }, [activeMode]);

  React.useEffect(() => {
    if (!isTrackedMode(activeMode)) {
      return;
    }

    const intervalId = setInterval(() => {
      setTimerTick((current) => current + 1);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [activeMode]);

  const previewApps = React.useMemo(() => getAppsForMode(selectedMode), [getAppsForMode, selectedMode]);
  const blockedAppsCount = previewApps.length;
  const modeToggleOn = selectedMode !== 'normal' && activeMode === selectedMode;
  const isSelectedProfileMode = selectedMode !== 'normal';
  const activeModeLabel = `${activeMode[0].toUpperCase()}${activeMode.slice(1)} Mode`;
  const activeModeSeconds = React.useMemo(() => {
    if (!isTrackedMode(activeMode)) {
      return 0;
    }

    const startedAt = modeStartRef.current[activeMode];
    const runningSeconds = startedAt ? Math.floor((Date.now() - startedAt) / 1000) : 0;
    return modeTotals[activeMode] + runningSeconds;
  }, [activeMode, modeTotals, timerTick]);
  const modes = [
    { key: 'normal' as const, label: 'Normal' },
    { key: 'gaming' as const, label: 'Gaming' },
    { key: 'study' as const, label: 'Study' },
    { key: 'work' as const, label: 'Work' },
  ];

  const handleSelectMode = React.useCallback((mode: typeof modes[number]['key']) => {
    setSelectedMode(mode);
  }, []);

  const handleToggleMode = React.useCallback((enabled: boolean) => {
    if (selectedMode === 'normal') {
      return;
    }

    if (enabled && previewApps.length === 0) {
      Alert.alert('No apps selected', `Please select apps first for ${selectedMode[0].toUpperCase()}${selectedMode.slice(1)} Mode.`);
      return;
    }

    void setActiveMode(enabled ? selectedMode : 'normal');
  }, [previewApps.length, selectedMode, setActiveMode]);

  const handleRemoveAppFromMode = React.useCallback((appId: string) => {
    if (selectedMode !== 'normal') {
      void removeAppFromMode(selectedMode as 'gaming' | 'study' | 'work', appId);
    }
  }, [selectedMode, removeAppFromMode]);

  const openModePicker = React.useCallback(() => {
    if (selectedMode === 'normal') {
      return;
    }

    const modeApps = getAppsForMode(selectedMode);
    setSelectedIds(new Set(modeApps.map((app) => app.id)));
    setPickerVisible(true);
  }, [getAppsForMode, selectedMode]);

  const togglePickerApp = React.useCallback((appId: string) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(appId)) {
        next.delete(appId);
      } else {
        next.add(appId);
      }
      return next;
    });
  }, []);

  const handleConfirmPicker = React.useCallback(async () => {
    if (selectedMode === 'normal') {
      return;
    }

    setPickerSaving(true);
    try {
      const saved = await saveModeApps(selectedMode, Array.from(selectedIds));
      if (saved) {
        setPickerVisible(false);
      }
    } finally {
      setPickerSaving(false);
    }
  }, [saveModeApps, selectedIds, selectedMode]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.background }]}>
      <Header title="NetGuard" />
      <View style={styles.statsRow}>
        <StatsCard label="Blocked" value={blockedAppsCount} color="#FF6B6B" />
        <StatsCard label="Active" value={installedApps.length} color="#7C5CFF" />
        <StatsCard label={activeModeLabel} value={formatDuration(activeModeSeconds)} color="#4DD0E1" />
      </View>

      <View style={styles.modeCard}>
        <Text style={[styles.modeTitle, { color: palette.text }]}>Profile Mode</Text>
        <Text style={[styles.modeSubtitle, { color: palette.mutedText }]}>Select a section to preview saved apps and use the mode toggle here.</Text>
        <View style={styles.modeRow}>
          {modes.map((mode) => (
            <TouchableOpacity
              key={mode.key}
              style={[
                styles.modeButton,
                selectedMode === mode.key && { backgroundColor: '#7C5CFF', borderColor: '#7C5CFF' },
              ]}
              onPress={() => handleSelectMode(mode.key)}
            >
              <Text style={[styles.modeButtonText, { color: selectedMode === mode.key ? '#ffffff' : palette.text }]}>{mode.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={[styles.sectionTitle, { color: palette.text }]}>{selectedMode === 'normal' ? 'Normal Mode' : `${selectedMode.toUpperCase()} Mode`} Apps</Text>
        {selectedMode !== 'normal' && (
          <Switch value={modeToggleOn} onValueChange={handleToggleMode} />
        )}
        </View>
        <Text style={[styles.sectionSub, { color: palette.mutedText }]}>
          {blockedAppsCount} {blockedAppsCount === 1 ? 'app is' : 'apps are'} selected for this mode
        </Text>
      </View>

      {!loading && error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={previewApps}
        keyExtractor={(item) => item.id}
        contentContainerStyle={previewApps.length === 0 ? styles.emptyList : styles.list}
        renderItem={({ item }) => (
          <AppCard
            app={item}
            showToggle
            enabled={isSelectedProfileMode ? modeToggleOn : isAppVisible(item.id)}
            onToggle={(value) => {
              if (!isSelectedProfileMode) {
                void setAppVisible(item.id, value);
              }
            }}
            toggleDisabled={isSelectedProfileMode}
            showRemoveButton={isSelectedProfileMode}
            onRemove={() => handleRemoveAppFromMode(item.id)}
          />
        )}
        ListEmptyComponent={<Text style={[styles.emptyState, { color: palette.mutedText }]}>No apps selected for this mode.</Text>}
      />
      <View style={{ position: 'absolute', right: 0, bottom: 50, left: 0, alignItems: 'center' }} pointerEvents="box-none">
            <FloatingAction
              label={isSelectedProfileMode ? 'Add App' : 'Quick Block'}
              iconName={isSelectedProfileMode ? 'add' : 'flash'}
              onPress={isSelectedProfileMode ? openModePicker : undefined}
            />
      </View>

      <Modal visible={pickerVisible} transparent animationType="slide" onRequestClose={() => setPickerVisible(false)}>
        <View style={styles.sheetOverlay}>
          <View style={[styles.sheetBody, { backgroundColor: palette.background, borderColor: palette.border }]}> 
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: palette.text }]}>{`${selectedMode[0].toUpperCase()}${selectedMode.slice(1)} Mode Apps`}</Text>
              <TouchableOpacity style={[styles.sheetCloseBtn, { backgroundColor: palette.surface }]} onPress={() => setPickerVisible(false)}>
                <Ionicons name="close" size={18} color={palette.mutedText} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={installedApps}
              keyExtractor={(item) => item.id}
              numColumns={3}
              style={styles.sheetList}
              columnWrapperStyle={styles.sheetRow}
              contentContainerStyle={styles.sheetListContent}
              renderItem={({ item }) => {
                const selected = selectedIds.has(item.id);
                const iconUri = getIconUri(item.icon);

                return (
                  <TouchableOpacity
                    activeOpacity={0.9}
                    style={[styles.appTile, { backgroundColor: palette.card, borderColor: palette.border }]}
                    onPress={() => togglePickerApp(item.id)}
                  >
                    <View style={[styles.tileCheckbox, { borderColor: selected ? '#7C5CFF' : palette.border, backgroundColor: selected ? '#7C5CFF' : 'transparent' }]}>
                      {selected ? <Ionicons name="checkmark" size={12} color="#ffffff" /> : null}
                    </View>
                    {iconUri ? (
                      <Image source={{ uri: iconUri }} style={styles.tileIcon} />
                    ) : (
                      <View style={[styles.tileFallback, { backgroundColor: 'rgba(124, 92, 255, 0.18)' }]}>
                        <Text style={[styles.tileFallbackText, { color: palette.text }]}>{getInitials(item.name)}</Text>
                      </View>
                    )}
                    <Text numberOfLines={2} style={[styles.tileName, { color: palette.text }]}>{item.name}</Text>
                  </TouchableOpacity>
                );
              }}
            />
            <TouchableOpacity
              style={[styles.confirmButton, { backgroundColor: pickerSaving ? '#8f7fe0' : '#7C5CFF' }]}
              onPress={() => void handleConfirmPicker()}
              disabled={pickerSaving}
            >
              <Text style={styles.confirmButtonText}>{pickerSaving ? 'Saving...' : 'Confirm'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statsRow: { flexDirection: 'row', padding: 16, justifyContent: 'space-between' },
  modeCard: { marginHorizontal: 16, marginTop: 2, padding: 14, borderRadius: 16, backgroundColor: 'rgba(124, 92, 255, 0.08)' },
  modeTitle: { fontSize: 16, fontWeight: '800' },
  modeSubtitle: { marginTop: 4, fontSize: 12, lineHeight: 18 },
  modeRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  modeButton: { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(124, 92, 255, 0.24)', alignItems: 'center' },
  modeButtonText: { fontSize: 13, fontWeight: '700' },
  modeToggleInline: {
    marginTop: 12,
    borderTopWidth: 1,
    paddingTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modeToggleLabel: { fontSize: 14, fontWeight: '700' },
  sectionHeader: { paddingHorizontal: 16, paddingTop: 8 },
  sectionTitle: { fontSize: 20, fontWeight: '700' },
  sectionSub: { fontSize: 12 },
  error: { color: '#FF6B6B', paddingHorizontal: 16, paddingTop: 8 },
  list: { paddingBottom: 120 },
  emptyList: { flexGrow: 1, justifyContent: 'center', paddingBottom: 120 },
  emptyState: { textAlign: 'center', paddingHorizontal: 16 },
  modeAppsListInline: {
    marginTop: 10,
    gap: 8,
  },
  modeAppItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  modeAppLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modeAppIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
  },
  modeAppIconFallback: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeAppInitials: {
    fontSize: 12,
    fontWeight: '700' as const,
  },
  modeAppName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600' as const,
  },
  modeAppRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modeAppEmpty: {
    fontSize: 12,
    textAlign: 'center' as const,
    paddingVertical: 8,
  },
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  sheetBody: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 18,
    minHeight: '62%',
    maxHeight: '86%',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  sheetCloseBtn: {
    borderRadius: 10,
    padding: 8,
  },
  sheetList: {
    marginTop: 12,
  },
  sheetListContent: {
    paddingBottom: 12,
  },
  sheetRow: {
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  appTile: {
    flex: 1,
    marginHorizontal: 5,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    minHeight: 128,
  },
  tileCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 2,
  },
  tileIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    marginTop: 12,
    backgroundColor: '#111',
  },
  tileFallback: {
    width: 50,
    height: 50,
    borderRadius: 12,
    marginTop: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileFallbackText: {
    fontSize: 16,
    fontWeight: '700',
  },
  tileName: {
    marginTop: 10,
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '600',
  },
  confirmButton: {
    marginTop: 10,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
});

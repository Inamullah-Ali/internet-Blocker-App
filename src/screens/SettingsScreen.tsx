import React from 'react';
import { Alert, FlatList, Image, Modal, SafeAreaView, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import Header from '../components/Header';
import { useAppTheme } from '../context/ThemeContext';
import { useAppLock } from '../context/AppLockContext';
import { isDeviceAdminActive, isSelfUninstallBlocked, requestDeviceAdmin, setSelfUninstallBlocked } from '../native/appBlocking';
import { useInstalledApps } from '../context/InstalledAppsContext';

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

export default function SettingsScreen() {
  const {preference, palette, setPreference } = useAppTheme();
  const { enabled, setEnabled } = useAppLock();
  const { activeMode, installedApps, getAppsForMode, saveModeApps } = useInstalledApps();
  const [saving, setSaving] = React.useState(false);
  const [deviceAdminActive, setDeviceAdminActive] = React.useState(false);
  const [protectFromUninstall, setProtectFromUninstall] = React.useState(false);
  const [adminBusy, setAdminBusy] = React.useState(false);
  const [modeBusy, setModeBusy] = React.useState(false);
  const [pickerVisible, setPickerVisible] = React.useState(false);
  const [pickerSaving, setPickerSaving] = React.useState(false);
  const [pickerMode, setPickerMode] = React.useState<'gaming' | 'study' | 'work'>('gaming');
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());

  React.useEffect(() => {
    void (async () => {
      const active = await isDeviceAdminActive();
      const blocked = active ? await isSelfUninstallBlocked() : false;
      setDeviceAdminActive(active);
      setProtectFromUninstall(blocked);
    })();
  }, []);

  const handleToggleAppLock = React.useCallback(async (nextEnabled: boolean) => {
    if (!nextEnabled) {
      Alert.alert('Disable app lock?', 'This will turn off device-security app lock.', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disable',
          style: 'destructive',
          onPress: () => {
            setSaving(true);
            void setEnabled(false).finally(() => setSaving(false));
          },
        },
      ]);
      return;
    }

    setSaving(true);
    const ok = await setEnabled(true);
    setSaving(false);

    if (!ok) {
      Alert.alert('Enable failed', 'Unable to enable app lock right now.');
      return;
    }

    Alert.alert('App lock enabled', 'The app will now unlock using your device security.');
  }, [setEnabled]);

  const handleToggleUninstallProtection = React.useCallback(async (nextValue: boolean) => {
    if (!nextValue) {
      setAdminBusy(true);
      try {
        await setSelfUninstallBlocked(false);
        setProtectFromUninstall(false);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unable to disable uninstall protection.';
        Alert.alert('Protection error', message);
      } finally {
        setAdminBusy(false);
      }
      return;
    }

    setAdminBusy(true);
    try {
      const active = await isDeviceAdminActive();
      let adminReady = active;

      if (!adminReady) {
        adminReady = await requestDeviceAdmin();
        setDeviceAdminActive(adminReady);
      }

      if (!adminReady) {
        Alert.alert('Device admin required', 'Enable device admin to protect this app from uninstall.');
        return;
      }

      await setSelfUninstallBlocked(true);
      setProtectFromUninstall(true);
      setDeviceAdminActive(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to enable uninstall protection.';
      Alert.alert('Protection error', message);
    } finally {
      setAdminBusy(false);
    }
  }, []);

  const handleSelectMode = React.useCallback((mode: 'gaming' | 'study' | 'work') => {
    setModeBusy(true);
    const modeApps = getAppsForMode(mode);
    setPickerMode(mode);
    setSelectedIds(new Set(modeApps.map((app) => app.id)));
    setPickerVisible(true);
    setModeBusy(false);
  }, [getAppsForMode]);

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
    setPickerSaving(true);
    try {
      const saved = await saveModeApps(pickerMode, Array.from(selectedIds));
      if (!saved) {
        Alert.alert('Save failed', 'Unable to save selected apps right now.');
        return;
      }
      setPickerVisible(false);
    } finally {
      setPickerSaving(false);
    }
  }, [pickerMode, saveModeApps, selectedIds]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.background }]}>
      <Header title="Settings" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={[styles.label, { color: palette.text }]}>Theme</Text>
            <Text style={[styles.small, { color: palette.mutedText }]}>Choose System, Light, or Dark!</Text>
          </View>
        </View>
        <View style={[styles.options, { backgroundColor: palette.surface, borderColor: palette.border }]}> 
          <TouchableOpacity
            style={[styles.option, preference === 'system' && styles.optionActive]}
            onPress={() => void setPreference('system')}
          >
            <Text style={[styles.optionText, { color: preference === 'system' ? '#ffffff' : palette.text }]}>System</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.option, preference === 'light' && styles.optionActive]}
            onPress={() => void setPreference('light')}
          >
            <Text style={[styles.optionText, { color: preference === 'light' ? '#ffffff' : palette.text }]}>Light</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.option, preference === 'dark' && styles.optionActive]}
            onPress={() => void setPreference('dark')}
          >
            <Text style={[styles.optionText, { color: preference === 'dark' ? '#ffffff' : palette.text }]}>Dark</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.lockSection, { backgroundColor: palette.surface, borderColor: palette.border }]}> 
          <View style={styles.lockRow}>
            <View style={styles.rowText}>
              <Text style={[styles.label, { color: palette.text }]}>App Lock</Text>
              <Text style={[styles.small, { color: palette.mutedText }]}>
                {enabled ? 'Uses fingerprint, face, or device PIN/password.' : 'Turn on to protect the app with your device security.'}
              </Text>
            </View>
            <Switch value={enabled} onValueChange={(value) => void handleToggleAppLock(value)} disabled={saving} />
          </View>
        </View>
        <View style={[styles.lockSection, { backgroundColor: palette.surface, borderColor: palette.border }]}> 
          <Text style={[styles.label, { color: palette.text }]}>Modes</Text>
          <Text style={[styles.small, { color: palette.mutedText }]}>Tap mode to open bottom app picker with checkboxes.</Text>
          <View style={styles.modeList}>
            {(['gaming', 'study', 'work'] as const).map((mode) => (
              <TouchableOpacity
                key={mode}
                style={[
                  styles.modeOption,
                  activeMode === mode && styles.modeOptionActive,
                ]}
                onPress={() => void handleSelectMode(mode)}
                disabled={modeBusy}
              >
                <Text style={[styles.modeOptionText, { color: activeMode === mode ? '#ffffff' : palette.text }]}>
                  {mode === 'gaming' ? 'Gaming Mode' : mode === 'study' ? 'Study Mode' : 'Work Mode'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={[styles.lockSection, { backgroundColor: palette.surface, borderColor: palette.border }]}> 
          <View style={styles.lockRow}>
            <View style={styles.rowText}>
              <Text style={[styles.label, { color: palette.text }]}>Protect NetGuard from uninstall</Text>
              <Text style={[styles.small, { color: palette.mutedText }]}> 
                {protectFromUninstall
                  ? 'Uninstall is blocked for this app while device admin stays enabled.'
                  : 'Turn this on to require device admin before NetGuard can be removed.'}
              </Text>
            </View>
            <Switch
              value={protectFromUninstall}
              onValueChange={(value) => void handleToggleUninstallProtection(value)}
              disabled={adminBusy}
            />
          </View>
        </View>
        <View style={{justifyContent:'center', alignItems:'center',}}>
          <Text style={[styles.small, { color: palette.mutedText }]}>Subscription and advanced feature's coming soon!</Text>
        </View>
      </ScrollView>

      <Modal visible={pickerVisible} transparent animationType="slide" onRequestClose={() => setPickerVisible(false)}>
        <View style={styles.sheetOverlay}>
          <View style={[styles.sheetBody, { backgroundColor: palette.background, borderColor: palette.border }]}> 
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: palette.text }]}>{`${pickerMode[0].toUpperCase()}${pickerMode.slice(1)} Mode Apps`}</Text>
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
  content: { padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  rowText: { flex: 1, paddingRight: 16 },
  options: {
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 14,
    padding: 6,
    flexDirection: 'row',
  },
  lockSection: {
    marginTop: 16,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  lockRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  modeList: { marginTop: 12, gap: 8 },
  modeOption: { paddingVertical: 11, borderRadius: 12, borderWidth: 1, borderColor: '#7C5CFF', alignItems: 'center' },
  modeOptionActive: { backgroundColor: '#7C5CFF' },
  modeOptionText: { fontSize: 13, fontWeight: '700' },
  savePinButton: { flex: 1, backgroundColor: '#7C5CFF', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  savePinText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  option: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
  },
  optionActive: {
    backgroundColor: '#7C5CFF',
  },
  optionText: {
    fontSize: 13,
    fontWeight: '700',
  },
  label: { fontSize: 16, fontWeight: '700' },
  small: { marginTop: 6, fontSize: 12},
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
    fontSize: 14,
    fontWeight: '700',
  },
  tileName: {
    marginTop: 8,
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '600',
  },
  confirmButton: {
    marginTop: 8,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

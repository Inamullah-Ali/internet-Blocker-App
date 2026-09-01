import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getInstalledApps, InstalledApp } from '../native/installedApps';
import { blockApp, unblockApp } from '../native/appBlocking';

export type AppProfileMode = 'normal' | 'gaming' | 'study' | 'work';

type ProfileMode = Exclude<AppProfileMode, 'normal'>;
type ModeState = Record<ProfileMode, string[]>;

type InstalledAppsContextValue = {
  installedApps: InstalledApp[];
  visibleApps: InstalledApp[];
  loading: boolean;
  error: string | null;
  activeMode: AppProfileMode;
  getAppsForMode: (mode: AppProfileMode) => InstalledApp[];
  isAppVisible: (appId: string) => boolean;
  setAppVisible: (appId: string, visible: boolean) => Promise<boolean>;
  saveModeApps: (mode: AppProfileMode, appIds: string[]) => Promise<boolean>;
  removeAppFromMode: (mode: ProfileMode, appId: string) => Promise<boolean>;
  setActiveMode: (mode: AppProfileMode) => Promise<void>;
  reloadApps: () => Promise<void>;
};

const InstalledAppsContext = React.createContext<InstalledAppsContextValue | null>(null);
const ENABLED_APPS_KEY = '@netguard_enabled_apps';
const ACTIVE_MODE_KEY = '@netguard_active_mode';
const MODE_STATE_KEY = '@netguard_mode_state';

const DEFAULT_MODE_STATE: ModeState = {
  gaming: [],
  study: [],
  work: [],
};

function isAppProfileMode(value: string | null): value is AppProfileMode {
  return value === 'normal' || value === 'gaming' || value === 'study' || value === 'work';
}

export function InstalledAppsProvider({ children }: { children: React.ReactNode }) {
  const [installedApps, setInstalledApps] = React.useState<InstalledApp[]>([]);
  const [visibleAppIds, setVisibleAppIds] = React.useState<Set<string>>(new Set());
  const [manualBlockedAppIds, setManualBlockedAppIds] = React.useState<Set<string>>(new Set());
  const [activeMode, setActiveModeState] = React.useState<AppProfileMode>('normal');
  const [modeState, setModeState] = React.useState<ModeState>(DEFAULT_MODE_STATE);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Save enabled apps to AsyncStorage whenever they change
  const saveEnabledApps = React.useCallback(async (appIds: Set<string>) => {
    try {
      const idsArray = Array.from(appIds);
      await AsyncStorage.setItem(ENABLED_APPS_KEY, JSON.stringify(idsArray));
    } catch (err) {
      console.error('Failed to save enabled apps:', err);
    }
  }, []);

  // Load enabled apps from AsyncStorage
  const loadEnabledApps = React.useCallback(async (): Promise<Set<string>> => {
    try {
      const stored = await AsyncStorage.getItem(ENABLED_APPS_KEY);
      if (stored) {
        return new Set(JSON.parse(stored));
      }
    } catch (err) {
      console.error('Failed to load enabled apps:', err);
    }
    return new Set();
  }, []);

  const loadModeState = React.useCallback(async (): Promise<ModeState> => {
    try {
      const stored = await AsyncStorage.getItem(MODE_STATE_KEY);
      if (!stored) {
        return DEFAULT_MODE_STATE;
      }

      const parsed = JSON.parse(stored) as Partial<ModeState>;
      return {
        gaming: Array.isArray(parsed.gaming) ? parsed.gaming : [],
        study: Array.isArray(parsed.study) ? parsed.study : [],
        work: Array.isArray(parsed.work) ? parsed.work : [],
      };
    } catch (err) {
      console.error('Failed to load mode state:', err);
      return DEFAULT_MODE_STATE;
    }
  }, []);

  const saveModeState = React.useCallback(async (nextModeState: ModeState) => {
    try {
      await AsyncStorage.setItem(MODE_STATE_KEY, JSON.stringify(nextModeState));
    } catch (err) {
      console.error('Failed to save mode state:', err);
    }
  }, []);

  const saveActiveMode = React.useCallback(async (mode: AppProfileMode) => {
    try {
      await AsyncStorage.setItem(ACTIVE_MODE_KEY, mode);
    } catch (err) {
      console.error('Failed to save active mode:', err);
    }
  }, []);

  const applyBlockedApps = React.useCallback(async (nextBlockedAppIds: Set<string>) => {
    const currentlyBlockedAppIds = new Set(visibleAppIds);
    const blockTargets = installedApps.filter((app) => nextBlockedAppIds.has(app.id) && !currentlyBlockedAppIds.has(app.id));
    const unblockTargets = installedApps.filter((app) => currentlyBlockedAppIds.has(app.id) && !nextBlockedAppIds.has(app.id));

    await Promise.all([
      ...blockTargets.map((app) => blockApp(app.id)),
      ...unblockTargets.map((app) => unblockApp(app.id)),
    ]);
  }, [installedApps, visibleAppIds]);

  const reloadApps = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const apps = await getInstalledApps();
      const enabledApps = await loadEnabledApps();
      const storedModeState = await loadModeState();
      const storedActiveMode = await AsyncStorage.getItem(ACTIVE_MODE_KEY);
      
      // Keep only enabled apps that are still installed
      const installedAppIds = new Set(apps.map(app => app.id));
      const filteredEnabledApps = new Set(
        Array.from(enabledApps).filter(id => installedAppIds.has(id))
      );

      const filteredModeState: ModeState = {
        gaming: storedModeState.gaming.filter((id) => installedAppIds.has(id)),
        study: storedModeState.study.filter((id) => installedAppIds.has(id)),
        work: storedModeState.work.filter((id) => installedAppIds.has(id)),
      };
      
      setInstalledApps(apps);
      setManualBlockedAppIds(filteredEnabledApps);
      setModeState(filteredModeState);
      await saveEnabledApps(filteredEnabledApps);
      await saveModeState(filteredModeState);
      const resolvedActiveMode = isAppProfileMode(storedActiveMode) ? storedActiveMode : 'normal';
      setActiveModeState(resolvedActiveMode);
      setVisibleAppIds(resolvedActiveMode === 'normal' ? filteredEnabledApps : new Set(filteredModeState[resolvedActiveMode]));
    } catch {
      setInstalledApps([]);
      setVisibleAppIds(new Set());
      setManualBlockedAppIds(new Set());
      setModeState(DEFAULT_MODE_STATE);
      setError('Unable to read installed apps on this device.');
    } finally {
      setLoading(false);
    }
  }, [loadEnabledApps, loadModeState, saveEnabledApps, saveModeState]);

  // Initialize on mount: load persisted enabled apps and fetch app list
  React.useEffect(() => {
    const initializeApps = async () => {
      try {
        setLoading(true);
        setError(null);
        const apps = await getInstalledApps();
        const enabledApps = await loadEnabledApps();
        const storedActiveMode = await AsyncStorage.getItem(ACTIVE_MODE_KEY);
        const storedModeState = await loadModeState();
        
        // Keep only enabled apps that are still installed
        const installedAppIds = new Set(apps.map(app => app.id));
        const filteredEnabledApps = new Set(
          Array.from(enabledApps).filter(id => installedAppIds.has(id))
        );

        const filteredModeState: ModeState = {
          gaming: storedModeState.gaming.filter((id) => installedAppIds.has(id)),
          study: storedModeState.study.filter((id) => installedAppIds.has(id)),
          work: storedModeState.work.filter((id) => installedAppIds.has(id)),
        };
        
        setInstalledApps(apps);
        setModeState(filteredModeState);
        const resolvedActiveMode = isAppProfileMode(storedActiveMode) ? storedActiveMode : 'normal';
        setActiveModeState(resolvedActiveMode);

        const initialVisibleAppIds = resolvedActiveMode === 'normal'
          ? filteredEnabledApps
          : new Set(filteredModeState[resolvedActiveMode]);

        setManualBlockedAppIds(filteredEnabledApps);
        setVisibleAppIds(initialVisibleAppIds);
      } catch {
        setInstalledApps([]);
        setVisibleAppIds(new Set());
        setManualBlockedAppIds(new Set());
        setModeState(DEFAULT_MODE_STATE);
        setError('Unable to read installed apps on this device.');
      } finally {
        setLoading(false);
      }
    };

    void initializeApps();
  }, [loadEnabledApps]);

  const setAppVisible = React.useCallback(async (appId: string, visible: boolean) => {
    try {
      if (visible) {
        await blockApp(appId);
      } else {
        await unblockApp(appId);
      }

      if (activeMode === 'normal') {
        const next = new Set(manualBlockedAppIds);
        if (visible) {
          next.add(appId);
        } else {
          next.delete(appId);
        }

        setManualBlockedAppIds(next);
        setVisibleAppIds(next);
        void saveEnabledApps(next);
      } else {
        setVisibleAppIds((current) => {
          const next = new Set(current);
          if (visible) {
            next.add(appId);
          } else {
            next.delete(appId);
          }
          return next;
        });
        setModeState((currentModeState) => {
          const currentModeIds = new Set(currentModeState[activeMode]);
          if (visible) {
            currentModeIds.add(appId);
          } else {
            currentModeIds.delete(appId);
          }

          const nextModeState = {
            ...currentModeState,
            [activeMode]: Array.from(currentModeIds),
          };

          void saveModeState(nextModeState);
          return nextModeState;
        });
      }

      setError(null);
      return true;
    } catch (error) {
      const message = error instanceof Error 
        ? error.message 
        : 'Unable to update blocking state on this device.';
      setError(message);
      return false;
    }
  }, [activeMode, manualBlockedAppIds, saveEnabledApps, saveModeState]);

  const setActiveMode = React.useCallback(async (mode: AppProfileMode) => {
    const nextVisibleAppIds = mode === 'normal' ? new Set(manualBlockedAppIds) : new Set(modeState[mode]);
    await applyBlockedApps(nextVisibleAppIds);
    setActiveModeState(mode);
    setVisibleAppIds(nextVisibleAppIds);
    await saveActiveMode(mode);
  }, [applyBlockedApps, manualBlockedAppIds, modeState, saveActiveMode]);

  const saveModeApps = React.useCallback(async (mode: AppProfileMode, appIds: string[]) => {
    try {
      const installedIds = new Set(installedApps.map((app) => app.id));
      const filteredIds = appIds.filter((id) => installedIds.has(id));

      if (mode === 'normal') {
        const nextManualIds = new Set(filteredIds);
        setManualBlockedAppIds(nextManualIds);
        await saveEnabledApps(nextManualIds);
        setError(null);
        return true;
      }

      const nextModeState: ModeState = {
        ...modeState,
        [mode]: filteredIds,
      };

      setModeState(nextModeState);
      await saveModeState(nextModeState);
      setError(null);
      return true;
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : 'Unable to save mode apps on this device.';
      setError(message);
      return false;
    }
  }, [installedApps, modeState, saveEnabledApps, saveModeState]);

  const removeAppFromMode = React.useCallback(async (mode: ProfileMode, appId: string) => {
    try {
      const nextModeState: ModeState = {
        ...modeState,
        [mode]: modeState[mode].filter((id) => id !== appId),
      };

      setModeState(nextModeState);
      await saveModeState(nextModeState);

      if (activeMode === mode) {
        if (modeState[mode].includes(appId)) {
          await unblockApp(appId);
        }
        setVisibleAppIds((current) => {
          const next = new Set(current);
          next.delete(appId);
          return next;
        });
      }

      setError(null);
      return true;
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : 'Unable to remove app from mode.';
      setError(message);
      return false;
    }
  }, [activeMode, modeState, saveModeState]);

  const value = React.useMemo<InstalledAppsContextValue>(() => {
    const visibleApps = installedApps.filter((app) => visibleAppIds.has(app.id));
    const getAppsForMode = (mode: AppProfileMode) => {
      const ids = mode === 'normal' ? manualBlockedAppIds : new Set(modeState[mode]);
      return installedApps.filter((app) => ids.has(app.id));
    };

    return {
      installedApps,
      visibleApps,
      loading,
      error,
      activeMode,
      getAppsForMode,
      isAppVisible: (appId: string) => visibleAppIds.has(appId),
      setAppVisible,
      saveModeApps,
      removeAppFromMode,
      setActiveMode,
      reloadApps,
    };
  }, [activeMode, error, installedApps, loading, manualBlockedAppIds, modeState, removeAppFromMode, reloadApps, saveModeApps, setActiveMode, setAppVisible, visibleAppIds]);

  return <InstalledAppsContext.Provider value={value}>{children}</InstalledAppsContext.Provider>;
}

export function useInstalledApps() {
  const context = React.useContext(InstalledAppsContext);

  if (!context) {
    throw new Error('useInstalledApps must be used within an InstalledAppsProvider');
  }

  return context;
}

import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, AppStateStatus } from 'react-native';
import { authenticateWithDeviceSecurity } from '../native/appLock';

const APP_LOCK_ENABLED_KEY = '@netguard_app_lock_enabled';

type AppLockContextValue = {
  ready: boolean;
  enabled: boolean;
  isLocked: boolean;
  setEnabled: (enabled: boolean) => Promise<boolean>;
  authenticate: () => Promise<boolean>;
  lock: () => void;
};

const AppLockContext = React.createContext<AppLockContextValue | null>(null);

export function AppLockProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = React.useState(false);
  const [enabled, setEnabledState] = React.useState(false);
  const [isLocked, setIsLocked] = React.useState(false);

  React.useEffect(() => {
    let mounted = true;

    const loadState = async () => {
      try {
        const storedEnabled = await AsyncStorage.getItem(APP_LOCK_ENABLED_KEY);
        if (!mounted) {
          return;
        }

        const nextEnabled = storedEnabled === 'true';
        setEnabledState(nextEnabled);
        setIsLocked(nextEnabled);
      } finally {
        if (mounted) {
          setReady(true);
        }
      }
    };

    void loadState();

    return () => {
      mounted = false;
    };
  }, []);

  React.useEffect(() => {
    const handleStateChange = (nextState: AppStateStatus) => {
      if (nextState !== 'active' && enabled) {
        setIsLocked(true);
      }
    };

    const subscription = AppState.addEventListener('change', handleStateChange);

    return () => subscription.remove();
  }, [enabled]);

  const setEnabled = React.useCallback(async (nextEnabled: boolean) => {
    setEnabledState(nextEnabled);
    setIsLocked(nextEnabled);

    try {
      await AsyncStorage.setItem(APP_LOCK_ENABLED_KEY, String(nextEnabled));
      return true;
    } catch {
      return false;
    }
  }, []);

  const authenticate = React.useCallback(async () => {
    if (!enabled) {
      setIsLocked(false);
      return true;
    }

    const result = await authenticateWithDeviceSecurity();
    if (result) {
      setIsLocked(false);
    }

    return result;
  }, [enabled]);

  const clearPin = React.useCallback(async () => {
    setEnabledState(false);
    setIsLocked(false);

    try {
      await AsyncStorage.removeItem(APP_LOCK_ENABLED_KEY);
    } catch {
      // Keep in-memory state even if persistence fails.
    }
  }, []);

  const value = React.useMemo<AppLockContextValue>(() => {
    return {
      ready,
      enabled,
      isLocked,
      setEnabled,
      authenticate,
      clearPin,
      lock: () => {
        if (enabled) {
          setIsLocked(true);
        }
      },
    };
  }, [authenticate, clearPin, enabled, isLocked, ready, setEnabled]);

  return <AppLockContext.Provider value={value}>{children}</AppLockContext.Provider>;
}

export function useAppLock() {
  const context = React.useContext(AppLockContext);

  if (!context) {
    throw new Error('useAppLock must be used within an AppLockProvider');
  }

  return context;
}
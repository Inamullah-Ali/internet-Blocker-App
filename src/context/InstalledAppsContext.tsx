import React from 'react';
import { getInstalledApps, InstalledApp } from '../native/installedApps';
import { blockApp, unblockApp } from '../native/appBlocking';

type InstalledAppsContextValue = {
  installedApps: InstalledApp[];
  visibleApps: InstalledApp[];
  loading: boolean;
  error: string | null;
  isAppVisible: (appId: string) => boolean;
  setAppVisible: (appId: string, visible: boolean) => Promise<boolean>;
  reloadApps: () => Promise<void>;
};

const InstalledAppsContext = React.createContext<InstalledAppsContextValue | null>(null);

export function InstalledAppsProvider({ children }: { children: React.ReactNode }) {
  const [installedApps, setInstalledApps] = React.useState<InstalledApp[]>([]);
  const [visibleAppIds, setVisibleAppIds] = React.useState<Set<string>>(new Set());
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const reloadApps = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const apps = await getInstalledApps();
      setInstalledApps(apps);
      setVisibleAppIds(new Set());
    } catch {
      setInstalledApps([]);
      setVisibleAppIds(new Set());
      setError('Unable to read installed apps on this device.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void reloadApps();
  }, [reloadApps]);

  const setAppVisible = React.useCallback(async (appId: string, visible: boolean) => {
    try {
      if (visible) {
        await blockApp(appId);
      } else {
        await unblockApp(appId);
      }

      setVisibleAppIds((current) => {
        const next = new Set(current);
        if (visible) {
          next.add(appId);
        } else {
          next.delete(appId);
        }
        return next;
      });
      setError(null);
      return true;
    } catch (error) {
      const message = (error && (error.message || String(error))) || 'Unable to update blocking state on this device.';
      setError(message);
      return false;
    }
  }, []);

  const value = React.useMemo<InstalledAppsContextValue>(() => {
    const visibleApps = installedApps.filter((app) => visibleAppIds.has(app.id));

    return {
      installedApps,
      visibleApps,
      loading,
      error,
      isAppVisible: (appId: string) => visibleAppIds.has(appId),
      setAppVisible,
      reloadApps,
    };
  }, [error, installedApps, loading, reloadApps, setAppVisible, visibleAppIds]);

  return <InstalledAppsContext.Provider value={value}>{children}</InstalledAppsContext.Provider>;
}

export function useInstalledApps() {
  const context = React.useContext(InstalledAppsContext);

  if (!context) {
    throw new Error('useInstalledApps must be used within an InstalledAppsProvider');
  }

  return context;
}

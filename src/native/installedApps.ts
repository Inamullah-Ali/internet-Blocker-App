import { NativeModules, Platform } from 'react-native';

export type InstalledApp = {
  id: string;
  name: string;
  packageName?: string;
  icon?: string;
  subtitle?: string;
  systemApp?: boolean;
  isSelfApp?: boolean;
};

type InstalledAppsModule = {
  getInstalledApps: () => Promise<InstalledApp[]>;
};

const { InstalledApps } = NativeModules as { InstalledApps?: InstalledAppsModule };

export async function getInstalledApps(): Promise<InstalledApp[]> {
  if (Platform.OS !== 'android' || !InstalledApps?.getInstalledApps) {
    return [];
  }

  return InstalledApps.getInstalledApps();
}
import { NativeModules, Platform } from 'react-native';

export type BlockingStatus = {
  isRooted: boolean;
  blockingMethod: 'iptables' | 'vpn';
  blockedAppsCount: number;
  vpnRunning: boolean;
};

type AppBlockingModule = {
  blockApp: (packageName: string) => Promise<{ success: boolean; packageName: string; uid: number; method: string }>;
  unblockApp: (packageName: string) => Promise<{ success: boolean; packageName: string; uid: number; method: string }>;
  getBlockingStatus: () => Promise<BlockingStatus>;
  isDeviceAdminActive: () => Promise<boolean>;
  requestDeviceAdmin: () => Promise<boolean>;
  uninstallApp: (packageName: string) => Promise<boolean>;
  setSelfUninstallBlocked: (blocked: boolean) => Promise<boolean>;
  isSelfUninstallBlocked: () => Promise<boolean>;
};

const { AppBlocking } = NativeModules as { AppBlocking?: AppBlockingModule };

export async function blockApp(packageName: string): Promise<boolean> {
  if (Platform.OS !== 'android' || !AppBlocking?.blockApp) {
    return false;
  }

  try {
    const result = await AppBlocking.blockApp(packageName);
    return result.success;
  } catch (error) {
    const message = (error && (error.message || error.toString())) || `Failed to block app ${packageName}`;
    throw new Error(message);
  }
}

export async function unblockApp(packageName: string): Promise<boolean> {
  if (Platform.OS !== 'android' || !AppBlocking?.unblockApp) {
    return false;
  }

  try {
    const result = await AppBlocking.unblockApp(packageName);
    return result.success;
  } catch (error) {
    const message = (error && (error.message || error.toString())) || `Failed to unblock app ${packageName}`;
    throw new Error(message);
  }
}

export async function getBlockingStatus(): Promise<BlockingStatus | null> {
  if (Platform.OS !== 'android' || !AppBlocking?.getBlockingStatus) {
    return null;
  }

  try {
    return await AppBlocking.getBlockingStatus();
  } catch (error) {
    console.warn('Failed to get blocking status:', error);
    return null;
  }
}

export async function isDeviceAdminActive(): Promise<boolean> {
  if (Platform.OS !== 'android' || !AppBlocking?.isDeviceAdminActive) {
    return false;
  }

  try {
    return await AppBlocking.isDeviceAdminActive();
  } catch {
    return false;
  }
}

export async function requestDeviceAdmin(): Promise<boolean> {
  if (Platform.OS !== 'android' || !AppBlocking?.requestDeviceAdmin) {
    return false;
  }

  try {
    return await AppBlocking.requestDeviceAdmin();
  } catch (error) {
    const message = (error && (error.message || error.toString())) || 'Failed to request device admin permission';
    throw new Error(message);
  }
}

export async function uninstallApp(packageName: string): Promise<boolean> {
  if (Platform.OS !== 'android' || !AppBlocking?.uninstallApp) {
    return false;
  }

  try {
    return await AppBlocking.uninstallApp(packageName);
  } catch (error) {
    const message = (error && (error.message || error.toString())) || `Failed to uninstall app ${packageName}`;
    throw new Error(message);
  }
}

export async function setSelfUninstallBlocked(blocked: boolean): Promise<boolean> {
  if (Platform.OS !== 'android' || !AppBlocking?.setSelfUninstallBlocked) {
    return false;
  }

  try {
    return await AppBlocking.setSelfUninstallBlocked(blocked);
  } catch (error) {
    const message = (error && (error.message || error.toString())) || 'Failed to update uninstall protection';
    throw new Error(message);
  }
}

export async function isSelfUninstallBlocked(): Promise<boolean> {
  if (Platform.OS !== 'android' || !AppBlocking?.isSelfUninstallBlocked) {
    return false;
  }

  try {
    return await AppBlocking.isSelfUninstallBlocked();
  } catch {
    return false;
  }
}

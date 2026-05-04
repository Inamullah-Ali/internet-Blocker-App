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

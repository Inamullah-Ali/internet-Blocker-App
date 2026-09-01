import { NativeModules, Platform } from 'react-native';

type AppLockModule = {
  authenticate: () => Promise<boolean>;
};

const { AppLock } = NativeModules as { AppLock?: AppLockModule };

export async function authenticateWithDeviceSecurity(): Promise<boolean> {
  if (Platform.OS !== 'android' || !AppLock?.authenticate) {
    return false;
  }

  try {
    return await AppLock.authenticate();
  } catch (error) {
    const message = (error && (error.message || error.toString())) || 'Failed to authenticate with device security';
    throw new Error(message);
  }
}
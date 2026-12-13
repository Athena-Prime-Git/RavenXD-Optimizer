import { Capacitor, registerPlugin } from '@capacitor/core';

export interface NativeDeviceInfo {
  manufacturer: string;
  model: string;
  androidRelease: string;
  sdkInt: number;
  cpuCoreCount: number;
  totalRamMb: number;
  availableRamMb: number;
  isLowMemory: boolean;
  collectedAt: number;
  source: 'Android SDK';
}

interface RavenDevicePlugin {
  getDeviceInfo(): Promise<NativeDeviceInfo>;
}

const RavenDevice = registerPlugin<RavenDevicePlugin>('RavenDevice');

/**
 * Returns verified local Android SDK values, or null when the native bridge
 * is not present (for example, in a normal browser/PWA build).
 */
export const readNativeDeviceInfo = async (): Promise<NativeDeviceInfo | null> => {
  if (!Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable('RavenDevice')) {
    return null;
  }

  try {
    return await RavenDevice.getDeviceInfo();
  } catch (error) {
    console.warn('[RavenXD] Native device information is unavailable.', error);
    return null;
  }
};

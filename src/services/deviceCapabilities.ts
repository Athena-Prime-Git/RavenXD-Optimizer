import { Capacitor } from '@capacitor/core';

export type DevicePlatform = 'android' | 'ios' | 'web' | 'unknown';
export type RuntimeKind = 'native' | 'web';
export type AccessMode = 'standard' | 'shizuku' | 'root';

export type CapabilityStatus =
  | 'available'
  | 'limited'
  | 'requires_permission'
  | 'unavailable'
  | 'not_integrated';

export interface CapabilityItem {
  id: string;
  title: string;
  status: CapabilityStatus;
  access: AccessMode;
  description: string;
  limitation?: string;
}

export interface DeviceCapabilitySnapshot {
  platform: DevicePlatform;
  runtime: RuntimeKind;
  isNative: boolean;
  androidVersion: string | null;
  hardwareConcurrency: number | null;
  deviceMemoryGb: number | null;
  capabilities: CapabilityItem[];
  checkedAt: number;
}

type NavigatorWithOptionalMetrics = Navigator & {
  deviceMemory?: number;
};

const getPlatform = (): DevicePlatform => {
  const platform = Capacitor.getPlatform();
  if (platform === 'android' || platform === 'ios' || platform === 'web') {
    return platform;
  }
  return 'unknown';
};

/**
 * Creates an honest capability snapshot from APIs that are actually present.
 *
 * Important: Shizuku and root are deliberately reported as not integrated.
 * A web-layer check cannot safely or reliably prove that either is available.
 * They must be detected through a future native Kotlin bridge.
 */
export const getDeviceCapabilitySnapshot = (): DeviceCapabilitySnapshot => {
  const isNative = Capacitor.isNativePlatform();
  const platform = getPlatform();
  const nav = typeof navigator !== 'undefined'
    ? navigator as NavigatorWithOptionalMetrics
    : null;

  const pointerEvents = typeof window !== 'undefined' && 'PointerEvent' in window;
  const vibration = Boolean(nav && 'vibrate' in nav);
  const localStorageAvailable = (() => {
    try {
      if (typeof localStorage === 'undefined') return false;
      const key = '__ravenxd_capability_check__';
      localStorage.setItem(key, '1');
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  })();

  const appLauncherAvailable = isNative && Capacitor.isPluginAvailable('AppLauncher');

  const capabilities: CapabilityItem[] = [
    {
      id: 'touch-lab',
      title: 'Touch diagnostics',
      status: pointerEvents ? 'available' : 'limited',
      access: 'standard',
      description: pointerEvents
        ? 'Browser pointer events are available for in-app touch and gesture tests.'
        : 'Basic touch input is available, but advanced pointer diagnostics may be limited.',
      limitation: 'This measures interaction with RavenXD itself, not another game’s internal touch latency.',
    },
    {
      id: 'local-profiles',
      title: 'Local profiles and backups',
      status: localStorageAvailable ? 'available' : 'limited',
      access: 'standard',
      description: localStorageAvailable
        ? 'Local browser storage is available for settings and profiles.'
        : 'Persistent browser storage is unavailable or restricted in this runtime.',
    },
    {
      id: 'haptics',
      title: 'Haptic feedback',
      status: vibration ? 'available' : 'limited',
      access: 'standard',
      description: vibration
        ? 'The runtime exposes the Vibration API.'
        : 'The runtime does not expose the Vibration API.',
      limitation: 'Actual vibration behavior depends on the device, browser, and user settings.',
    },
    {
      id: 'external-app-launch',
      title: 'Open installed apps',
      status: appLauncherAvailable ? 'available' : 'not_integrated',
      access: 'standard',
      description: appLauncherAvailable
        ? 'The Capacitor AppLauncher plugin is available in this native build.'
        : 'Native app launching is not available in the current runtime.',
    },
    {
      id: 'device-telemetry',
      title: 'Native device telemetry',
      status: isNative && Capacitor.isPluginAvailable('RavenDevice') ? 'available' : isNative ? 'not_integrated' : 'unavailable',
      access: 'standard',
      description: isNative && Capacitor.isPluginAvailable('RavenDevice')
        ? 'The RavenDevice native bridge can read basic device information from the Android SDK.'
        : 'A native Android device information bridge is not present in this build.',
      limitation: 'CPU load, whole-device RAM, battery and thermal readings must come from supported native APIs.',
    },
    {
      id: 'shizuku',
      title: 'Shizuku integration',
      status: 'not_integrated',
      access: 'shizuku',
      description: 'Shizuku detection and permission requests require a dedicated native Kotlin integration.',
      limitation: 'This web-layer module never assumes Shizuku is installed, running, or authorized.',
    },
    {
      id: 'root',
      title: 'Root integration',
      status: 'not_integrated',
      access: 'root',
      description: 'Optional root support has not been implemented.',
      limitation: 'No root commands are executed or inferred by this module.',
    },
  ];

  return {
    platform,
    runtime: isNative ? 'native' : 'web',
    isNative,
    androidVersion: null,
    hardwareConcurrency: nav?.hardwareConcurrency ?? null,
    deviceMemoryGb: nav?.deviceMemory ?? null,
    capabilities,
    checkedAt: Date.now(),
  };
};

export const getCapabilityStatusLabel = (status: CapabilityStatus): string => {
  const labels: Record<CapabilityStatus, string> = {
    available: 'Available',
    limited: 'Limited',
    requires_permission: 'Permission required',
    unavailable: 'Unavailable',
    not_integrated: 'Not integrated yet',
  };
  return labels[status];
};

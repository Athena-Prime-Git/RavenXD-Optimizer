import { AppSettings, SensitivityProfile, GameItem, OptimizationEngineState, TestResult } from '../types';
import { getDefaultProfiles, getDefaultGames } from './optimizer';

const STORAGE_KEYS = {
  PROFILES: 'ravenxd_profiles_v2',
  ACTIVE_PROFILE_ID: 'ravenxd_active_profile_id_v2',
  POINTER_SPEED: 'ravenxd_pointer_speed_v2',
  TOUCH_SENSITIVITY: 'ravenxd_touch_sens_v2',
  AIM_ACCELERATION: 'ravenxd_aim_accel_v2',
  DRAG_SMOOTHING: 'ravenxd_drag_smoothing_v2',
  GYRO_SENSITIVITY: 'ravenxd_gyro_sens_v2',
  SETTINGS: 'ravenxd_settings_v2',
  OPTIMIZATION_ENGINE: 'ravenxd_opt_engine_v2',
  GAMES: 'ravenxd_games_v2',
  ACTIVE_DNS: 'ravenxd_active_dns_v2',
  TEST_HISTORY: 'ravenxd_test_history_v2',
};

// Safe localStorage wrapper (acts like AsyncStorage for web)
export const storage = {
  getItem: <T>(key: string, defaultValue: T): T => {
    try {
      if (typeof window === 'undefined') return defaultValue;
      const raw = localStorage.getItem(key);
      if (!raw) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  },

  setItem: <T>(key: string, value: T): void => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (e) {
      console.warn('Storage error:', e);
    }
  },

  getNumber: (key: string, defaultValue: number): number => {
    try {
      if (typeof window === 'undefined') return defaultValue;
      const raw = localStorage.getItem(key);
      if (raw === null) return defaultValue;
      const num = Number(raw);
      return Number.isNaN(num) ? defaultValue : num;
    } catch {
      return defaultValue;
    }
  },

  setNumber: (key: string, value: number): void => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(key, value.toString());
      }
    } catch (e) {
      console.warn('Storage error:', e);
    }
  }
};

export const defaultSettings: AppSettings = {
  batteryMode: 'balanced',
  hapticFeedback: true,
  rapidFireMode: false,
  adaptiveSensitivity: true,
  sniperPrecision: false,
  edgeRejection: true,
  palmRejection: true,
  thermalThrottleGuard: false,
  fpsStabilizer: false,
  nightGamingMode: false,
  focusMode: true,
  lowEndSurvival: false,
  tournamentMode: false,
  isBoosted: true,
};

export const defaultOptEngine: OptimizationEngineState = {
  touchResponse: true,
  gpuTurbo: true,
  ramCleaner: true,
  cpuPriority: true,
  thermalGuard: false,
  netOptimizer: true,
};

export function loadStoredProfiles(): SensitivityProfile[] {
  const custom = storage.getItem<SensitivityProfile[]>(STORAGE_KEYS.PROFILES, []);
  const defaults = getDefaultProfiles();
  return [...defaults, ...custom];
}

export function saveCustomProfiles(customProfiles: SensitivityProfile[]): void {
  storage.setItem(STORAGE_KEYS.PROFILES, customProfiles);
}

export function loadStoredGames(): GameItem[] {
  const stored = storage.getItem<GameItem[]>(STORAGE_KEYS.GAMES, []);
  const defaults = getDefaultGames();
  if (!stored || stored.length === 0) return defaults;
  // Merge defaults with stored custom settings
  return defaults.map(def => {
    const match = stored.find(s => s.id === def.id);
    return match ? { ...def, ...match } : def;
  });
}

export function saveStoredGames(games: GameItem[]): void {
  storage.setItem(STORAGE_KEYS.GAMES, games);
}

export function loadStoredSettings(): AppSettings {
  return storage.getItem<AppSettings>(STORAGE_KEYS.SETTINGS, defaultSettings);
}

export function saveStoredSettings(settings: AppSettings): void {
  storage.setItem(STORAGE_KEYS.SETTINGS, settings);
}

export function loadStoredOptEngine(): OptimizationEngineState {
  return storage.getItem<OptimizationEngineState>(STORAGE_KEYS.OPTIMIZATION_ENGINE, defaultOptEngine);
}

export function saveStoredOptEngine(state: OptimizationEngineState): void {
  storage.setItem(STORAGE_KEYS.OPTIMIZATION_ENGINE, state);
}

export function loadTestHistory(): TestResult[] {
  return storage.getItem<TestResult[]>(STORAGE_KEYS.TEST_HISTORY, []);
}

export function saveTestResult(result: TestResult): TestResult[] {
  const current = loadTestHistory();
  const updated = [result, ...current].slice(0, 20); // keep last 20
  storage.setItem(STORAGE_KEYS.TEST_HISTORY, updated);
  return updated;
}

export function clearTestHistory(): void {
  storage.setItem(STORAGE_KEYS.TEST_HISTORY, []);
}

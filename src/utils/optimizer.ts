import { SensitivityPreset, SensitivityProfile, GameItem, DnsPreset, AppSettings, LivePerformanceMetrics } from '../types';

export const PRESET_CONFIGS: Record<SensitivityPreset, { pointerSpeed: number; touchSensitivity: number; aimAcceleration: number; dragSmoothing: number; gyroSensitivity: number }> = {
  LOW: { pointerSpeed: 20, touchSensitivity: 25, aimAcceleration: 20, dragSmoothing: 75, gyroSensitivity: 30 },
  NORMAL: { pointerSpeed: 45, touchSensitivity: 50, aimAcceleration: 35, dragSmoothing: 60, gyroSensitivity: 45 },
  HIGH: { pointerSpeed: 70, touchSensitivity: 75, aimAcceleration: 55, dragSmoothing: 50, gyroSensitivity: 65 },
  ULTRA: { pointerSpeed: 90, touchSensitivity: 90, aimAcceleration: 75, dragSmoothing: 35, gyroSensitivity: 85 },
  ESPORTS: { pointerSpeed: 100, touchSensitivity: 100, aimAcceleration: 90, dragSmoothing: 20, gyroSensitivity: 100 },
};

/**
 * Calculates a combat score (0-100) based on responsiveness, system state, and latency
 */
export function calculateCombatScore(params: {
  pointerSpeed: number;
  touchSensitivity: number;
  isBoosted: boolean;
  tournamentMode: boolean;
  batteryMode: 'performance' | 'balanced' | 'battery';
  ping: number;
}): number {
  const { pointerSpeed, touchSensitivity, isBoosted, tournamentMode, batteryMode, ping } = params;

  // Base from touch calibration (average of pointer & sensitivity)
  let score = (pointerSpeed * 0.4) + (touchSensitivity * 0.4);

  // Boost and tournament mode multipliers
  if (isBoosted) score += 12;
  if (tournamentMode) score += 15;

  // Battery mode impact
  if (batteryMode === 'performance') score += 8;
  else if (batteryMode === 'battery') score -= 12;

  // Latency penalty: low ping is rewarded, high ping reduces score
  if (ping <= 25) score += 5;
  else if (ping > 60) score -= Math.min(25, (ping - 60) * 0.4);

  return Math.min(99, Math.max(15, Math.round(score)));
}

/**
 * Calculates effective touch latency in ms based on device & sensitivity settings
 */
export function calculateTouchLatency(params: {
  touchSensitivity: number;
  rapidFireMode: boolean;
  isBoosted: boolean;
  lowEndSurvival: boolean;
}): number {
  const { touchSensitivity, rapidFireMode, isBoosted, lowEndSurvival } = params;

  // Standard smartphone base latency: 28ms - 38ms
  let latency = 34 - (touchSensitivity * 0.16); // up to -16ms

  if (rapidFireMode) latency -= 3.5;
  if (isBoosted) latency -= 4;
  if (lowEndSurvival) latency += 2; // conservative polling to prevent frame stutter

  return Math.max(6.5, Number(latency.toFixed(1)));
}

/**
 * Scales pointer input delta for smooth and fast aim simulation
 */
export function scalePointerDelta(
  dx: number,
  dy: number,
  pointerSpeed: number,
  aimAcceleration: number
): { x: number; y: number; speedMultiplier: number } {
  // Speed multiplier from 0.5x (at 0) to 2.5x (at 100)
  const baseScale = 0.5 + (pointerSpeed / 100) * 2.0;
  
  // Acceleration based on movement velocity magnitude
  const distance = Math.hypot(dx, dy);
  const accelFactor = 1 + ((aimAcceleration / 100) * (Math.min(distance, 50) / 50));
  
  const finalMultiplier = baseScale * accelFactor;

  return {
    x: dx * finalMultiplier,
    y: dy * finalMultiplier,
    speedMultiplier: Number(finalMultiplier.toFixed(2))
  };
}

/**
 * Default Game Items matching the battle royale games
 */
export function getDefaultGames(): GameItem[] {
  return [
    {
      id: 'freefire',
      name: 'Free Fire',
      packageName: 'com.dts.freefireth',
      iconType: 'flame',
      accentColor: '#FFB800',
      installed: true,
      autoBoost: true,
      overrides: { pointerSpeed: 75, touchSensitivity: 85, aimAcceleration: 50, dragSmoothing: 45, gyroSensitivity: 60 }
    },
    {
      id: 'freefiremax',
      name: 'Free Fire MAX',
      packageName: 'com.dts.freefiremax',
      iconType: 'flame',
      accentColor: '#FF5722',
      installed: true,
      autoBoost: true,
      overrides: { pointerSpeed: 80, touchSensitivity: 90, aimAcceleration: 60, dragSmoothing: 40, gyroSensitivity: 70 }
    },
    {
      id: 'pubg',
      name: 'PUBG Mobile',
      packageName: 'com.tencent.ig',
      iconType: 'target',
      accentColor: '#EAB308',
      installed: true,
      autoBoost: false,
      overrides: { pointerSpeed: 65, touchSensitivity: 70, aimAcceleration: 40, dragSmoothing: 65, gyroSensitivity: 80 }
    },
    {
      id: 'codm',
      name: 'COD Mobile',
      packageName: 'com.activision.callofduty.shooter',
      iconType: 'zap',
      accentColor: '#10B981',
      installed: true,
      autoBoost: true,
      overrides: { pointerSpeed: 70, touchSensitivity: 80, aimAcceleration: 55, dragSmoothing: 50, gyroSensitivity: 75 }
    },
    {
      id: 'fortnite',
      name: 'Fortnite',
      packageName: 'com.epicgames.fortnite',
      iconType: 'shield',
      accentColor: '#06B6D4',
      installed: false,
      autoBoost: false,
      overrides: { pointerSpeed: 75, touchSensitivity: 75, aimAcceleration: 60, dragSmoothing: 55, gyroSensitivity: 50 }
    },
    {
      id: 'apex',
      name: 'Apex Legends',
      packageName: 'com.ea.gp.apexlegendsmobilefps',
      iconType: 'shield',
      accentColor: '#EF4444',
      installed: false,
      autoBoost: false,
      overrides: { pointerSpeed: 85, touchSensitivity: 85, aimAcceleration: 70, dragSmoothing: 40, gyroSensitivity: 85 }
    },
    {
      id: 'newstate',
      name: 'New State',
      packageName: 'com.pubg.newstate',
      iconType: 'target',
      accentColor: '#8B5CF6',
      installed: false,
      autoBoost: false,
      overrides: { pointerSpeed: 68, touchSensitivity: 72, aimAcceleration: 45, dragSmoothing: 60, gyroSensitivity: 70 }
    },
    {
      id: 'warzone',
      name: 'Warzone',
      packageName: 'com.activision.warzone',
      iconType: 'gamepad',
      accentColor: '#84CC16',
      installed: false,
      autoBoost: false,
      overrides: { pointerSpeed: 72, touchSensitivity: 78, aimAcceleration: 50, dragSmoothing: 55, gyroSensitivity: 80 }
    },
    {
      id: 'deltaforce',
      name: 'Delta Force',
      packageName: 'com.garena.deltaforce',
      iconType: 'shield',
      accentColor: '#F97316',
      installed: false,
      autoBoost: false,
      overrides: { pointerSpeed: 76, touchSensitivity: 80, aimAcceleration: 52, dragSmoothing: 48, gyroSensitivity: 65 }
    }
  ];
}

/**
 * Default Gaming DNS Presets
 */
export function getDefaultDnsPresets(): DnsPreset[] {
  return [
    {
      id: 'google',
      name: 'Google DNS',
      primary: '8.8.8.8',
      secondary: '8.8.4.4',
      region: 'Global',
      recommendedFor: 'Reliable latency and zero packet loss',
      estimatedPing: 22
    },
    {
      id: 'cloudflare',
      name: 'Cloudflare',
      primary: '1.1.1.1',
      secondary: '1.0.0.1',
      region: 'Global',
      recommendedFor: 'Fastest overall query resolution for shooter games',
      estimatedPing: 17
    },
    {
      id: 'gaming_asia',
      name: 'Gaming Asia',
      primary: '103.86.96.100',
      secondary: '103.86.99.100',
      region: 'Asia',
      recommendedFor: 'Optimized routing for Singapore, India & SEA servers',
      estimatedPing: 28
    },
    {
      id: 'gaming_eu',
      name: 'Gaming EU',
      primary: '185.228.168.9',
      secondary: '185.228.169.9',
      region: 'Europe',
      recommendedFor: 'Frankfurt & London dedicated gaming hops',
      estimatedPing: 24
    },
    {
      id: 'gaming_na',
      name: 'Gaming NA',
      primary: '76.76.19.19',
      secondary: '76.223.122.150',
      region: 'N. America',
      recommendedFor: 'US-East & US-Central direct low-jitter routing',
      estimatedPing: 19
    }
  ];
}

/**
 * Default preset profiles
 */
export function getDefaultProfiles(): SensitivityProfile[] {
  return [
    {
      id: 'freefire-esports',
      name: 'Free Fire One-Tap Pro',
      isCustom: false,
      iconName: 'flame',
      pointerSpeed: 82,
      touchSensitivity: 94,
      aimAcceleration: 65,
      dragSmoothing: 42,
      gyroSensitivity: 70,
      rapidFire: true,
      sniperPrecision: false
    },
    {
      id: 'pubg-gyro-god',
      name: 'PUBG Gyro Sniper',
      isCustom: false,
      iconName: 'target',
      pointerSpeed: 68,
      touchSensitivity: 74,
      aimAcceleration: 40,
      dragSmoothing: 65,
      gyroSensitivity: 92,
      rapidFire: false,
      sniperPrecision: true
    },
    {
      id: 'codm-smg-rusher',
      name: 'CODM Close Combat',
      isCustom: false,
      iconName: 'zap',
      pointerSpeed: 80,
      touchSensitivity: 86,
      aimAcceleration: 60,
      dragSmoothing: 48,
      gyroSensitivity: 75,
      rapidFire: true,
      sniperPrecision: false
    }
  ];
}

/**
 * AI Device Analysis based on browser hardware capabilities
 */
export function generateAiRecommendation(hardware: {
  deviceMemoryGb?: number;
  hardwareConcurrency?: number;
  screenHz?: number;
}) {
  const memory = hardware.deviceMemoryGb || 6;
  const cores = hardware.hardwareConcurrency || 8;
  const hz = hardware.screenHz || 120;

  let tier: 'High-End Esports' | 'Mid-Range Competitor' | 'Budget Performance' = 'Mid-Range Competitor';
  let recommendedPreset: SensitivityPreset = 'HIGH';
  let recommendedRamBoost = true;
  let recommendedLowEnd = false;

  if (memory >= 8 && cores >= 8) {
    tier = 'High-End Esports';
    recommendedPreset = 'ESPORTS';
    recommendedLowEnd = false;
  } else if (memory <= 4 || cores <= 4) {
    tier = 'Budget Performance';
    recommendedPreset = 'NORMAL';
    recommendedLowEnd = true;
  }

  return {
    tier,
    detectedHardware: `${memory}GB RAM · ${cores} Cores · ${hz}Hz Display`,
    recommendedPreset,
    recommendedLowEnd,
    recommendedRamBoost,
    analysisText: `For ${tier} tier, we tuned touch polling rate to eliminate input delay without overloading your GPU scheduler. Drag smoothing is balanced for fast 180° turns in Free Fire and PUBG.`
  };
}

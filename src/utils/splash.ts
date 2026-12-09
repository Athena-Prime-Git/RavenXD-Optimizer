export const SPLASH_IMAGE_SRC = '/assets/aistudio/file_00000000642881f4bacd087658b1cee5_51539253.png';

export const SPLASH_MIN_DISPLAY_MS = 1100;
export const SPLASH_MAX_WAIT_MS = 2400;
export const SPLASH_FADE_DURATION_MS = 450;

export type SplashScaleMode = 'cover' | 'contain-backdrop';

/**
 * Determines whether the splash screen should appear on initial mount.
 * Supports `?autostart=1` to skip immediately when requested, and prevents
 * re-showing once dismissed within the current app mount/session lifecycle.
 */
export function shouldShowSplashOnLaunch(search: string, hasCompletedInMount: boolean): boolean {
  if (hasCompletedInMount) return false;
  if (typeof search === 'string') {
    const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
    if (params.get('autostart') === '1') {
      return false;
    }
  }
  return true;
}

/**
 * Determines if the splash screen can begin its fade-out transition.
 * Guarantees initialization is never blocked past `maxWaitMs`.
 */
export function canDismissSplash(params: {
  elapsedMs: number;
  minDisplayMs?: number;
  maxWaitMs?: number;
  documentReady: boolean;
  fontsReady: boolean;
  imageReady: boolean;
}): boolean {
  const minDisplayMs = params.minDisplayMs ?? SPLASH_MIN_DISPLAY_MS;
  const maxWaitMs = params.maxWaitMs ?? SPLASH_MAX_WAIT_MS;

  if (params.elapsedMs >= maxWaitMs) {
    return true;
  }

  if (params.elapsedMs < minDisplayMs) {
    return false;
  }

  return params.documentReady && params.fontsReady && params.imageReady;
}

/**
 * Chooses optimal scaling mode for the 887x1774 (1:2) portrait splash image
 * across Android phones, tablets, and desktop screens so the RavenXD Optimizer
 * logo and central artwork remain visible and properly proportioned.
 */
export function getSplashScaleMode(viewportWidth: number, viewportHeight: number): SplashScaleMode {
  if (viewportWidth <= 0 || viewportHeight <= 0) return 'cover';
  const aspectRatio = viewportWidth / viewportHeight;
  // Standard portrait Android phones (9:21 = 0.43, 9:20 = 0.45, 9:18 = 0.50, 9:16 = 0.5625)
  // use edge-to-edge center-crop cover; wider portrait tablets/foldables (>= 0.58) and
  // landscape screens preserve full 1:2 framing over the blurred backdrop without clipping.
  return aspectRatio < 0.58 ? 'cover' : 'contain-backdrop';
}

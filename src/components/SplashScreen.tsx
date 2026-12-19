import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  SPLASH_IMAGE_SRC,
  SPLASH_FADE_DURATION_MS,
  SPLASH_MAX_WAIT_MS,
  SPLASH_MIN_DISPLAY_MS,
  canDismissSplash,
  getSplashScaleMode,
  SplashScaleMode,
} from '../utils/splash';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [isFading, setIsFading] = useState(false);
  const [scaleMode, setScaleMode] = useState<SplashScaleMode>(() =>
    typeof window !== 'undefined'
      ? getSplashScaleMode(window.innerWidth, window.innerHeight)
      : 'cover'
  );

  const startedAtRef = useRef<number>(
    typeof performance !== 'undefined' ? performance.now() : Date.now()
  );
  const readinessRef = useRef({
    documentReady: typeof document !== 'undefined' ? document.readyState === 'complete' : true,
    fontsReady: false,
    imageReady: false,
  });
  const dismissedRef = useRef(false);

  // Hand off seamlessly from the pre-hydration HTML #boot-splash element
  useLayoutEffect(() => {
    const preBoot = document.getElementById('boot-splash');
    if (preBoot) {
      preBoot.remove();
    }
  }, []);

  // Keep aspect scaling synced on orientation / resize across Android devices
  useEffect(() => {
    const updateScale = () => {
      setScaleMode(getSplashScaleMode(window.innerWidth, window.innerHeight));
    };
    window.addEventListener('resize', updateScale);
    window.addEventListener('orientationchange', updateScale);
    return () => {
      window.removeEventListener('resize', updateScale);
      window.removeEventListener('orientationchange', updateScale);
    };
  }, []);

  // Non-blocking initialization & resource readiness tracker
  useEffect(() => {
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;
    let checkTimer: ReturnType<typeof setInterval> | undefined;
    let maxFailSafeTimer: ReturnType<typeof setTimeout> | undefined;

    const triggerFadeOut = () => {
      if (dismissedRef.current) return;
      dismissedRef.current = true;
      if (checkTimer) clearInterval(checkTimer);
      if (maxFailSafeTimer) clearTimeout(maxFailSafeTimer);

      setIsFading(true);
      fadeTimer = setTimeout(() => {
        onComplete();
      }, SPLASH_FADE_DURATION_MS);
    };

    const evaluateReadiness = () => {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const elapsedMs = now - startedAtRef.current;

      if (
        canDismissSplash({
          elapsedMs,
          minDisplayMs: SPLASH_MIN_DISPLAY_MS,
          maxWaitMs: SPLASH_MAX_WAIT_MS,
          documentReady: readinessRef.current.documentReady,
          fontsReady: readinessRef.current.fontsReady,
          imageReady: readinessRef.current.imageReady,
        })
      ) {
        triggerFadeOut();
      }
    };

    // 1. Document load readiness
    const handleLoad = () => {
      readinessRef.current.documentReady = true;
      evaluateReadiness();
    };

    if (document.readyState === 'complete') {
      readinessRef.current.documentReady = true;
    } else {
      window.addEventListener('load', handleLoad, { once: true });
    }

    // 2. Web font readiness (non-blocking, capped)
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => {
          readinessRef.current.fontsReady = true;
          evaluateReadiness();
        })
        .catch(() => {
          readinessRef.current.fontsReady = true;
          evaluateReadiness();
        });
    } else {
      readinessRef.current.fontsReady = true;
    }

    // 3. Poll gently past minDisplayMs and enforce fail-safe maxWaitMs
    checkTimer = setInterval(evaluateReadiness, 80);
    maxFailSafeTimer = setTimeout(triggerFadeOut, SPLASH_MAX_WAIT_MS);

    return () => {
      window.removeEventListener('load', handleLoad);
      if (checkTimer) clearInterval(checkTimer);
      if (maxFailSafeTimer) clearTimeout(maxFailSafeTimer);
      if (fadeTimer) clearTimeout(fadeTimer);
    };
  }, [onComplete]);

  const handleImageReady = () => {
    readinessRef.current.imageReady = true;
  };

  return (
    <div
      data-testid="splash-screen"
      data-state={isFading ? 'fading' : 'visible'}
      aria-label="RavenXD Optimizer loading screen"
      className={`fixed inset-0 z-[9999] w-screen h-[100dvh] bg-[#020603] flex items-center justify-center overflow-hidden select-none transition-opacity ease-out ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        transitionDuration: `${SPLASH_FADE_DURATION_MS}ms`,
      }}
    >
      {/* Full-bleed edge-to-edge backdrop for wide/landscape screens so system edges never show bare bars */}
      {scaleMode === 'contain-backdrop' && (
        <>
          <img
            src={SPLASH_IMAGE_SRC}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center scale-110 blur-2xl opacity-45 pointer-events-none splash-backdrop-motion"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(2,6,3,0.92)_100%)] pointer-events-none"
          />
        </>
      )}

      {/* Primary RavenXD Optimizer Splash Artwork */}
      <img
        src={SPLASH_IMAGE_SRC}
        alt="RavenXD Optimizer"
        onLoad={handleImageReady}
        onError={handleImageReady}
        draggable={false}
        className={
          `splash-artwork-motion ${
            scaleMode === 'cover'
              ? 'relative z-10 w-full h-full object-cover object-center block'
              : 'relative z-10 h-full w-auto max-w-full object-contain object-center block'
          }`
        }
      />
      <div className="splash-loader" role="status" aria-label="RavenXD Optimizer is loading">
        <span className="splash-loader-label">INITIALIZING</span>
        <span className="splash-loader-track" aria-hidden="true">
          <span className="splash-loader-fill" />
        </span>
      </div>
    </div>
  );
};

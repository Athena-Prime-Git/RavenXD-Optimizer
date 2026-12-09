import test from 'node:test';
import assert from 'node:assert/strict';
import {
  shouldShowSplashOnLaunch,
  canDismissSplash,
  getSplashScaleMode,
  SPLASH_MIN_DISPLAY_MS,
  SPLASH_MAX_WAIT_MS,
} from './splash';

test('shouldShowSplashOnLaunch shows on normal initial launch and skips on autostart or after completion', () => {
  assert.equal(shouldShowSplashOnLaunch('', false), true);
  assert.equal(shouldShowSplashOnLaunch('?tab=games', false), true);
  assert.equal(shouldShowSplashOnLaunch('?autostart=1', false), false);
  assert.equal(shouldShowSplashOnLaunch('', true), false);
});

test('canDismissSplash waits for minDisplayMs and essential resources unless maxWaitMs exceeded', () => {
  assert.equal(
    canDismissSplash({
      elapsedMs: SPLASH_MIN_DISPLAY_MS - 100,
      documentReady: true,
      fontsReady: true,
      imageReady: true,
    }),
    false
  );

  assert.equal(
    canDismissSplash({
      elapsedMs: SPLASH_MIN_DISPLAY_MS,
      documentReady: true,
      fontsReady: false,
      imageReady: true,
    }),
    false
  );

  assert.equal(
    canDismissSplash({
      elapsedMs: SPLASH_MIN_DISPLAY_MS,
      documentReady: true,
      fontsReady: true,
      imageReady: true,
    }),
    true
  );

  // Never blocks past maxWaitMs even if a slow external font never resolves
  assert.equal(
    canDismissSplash({
      elapsedMs: SPLASH_MAX_WAIT_MS,
      documentReady: false,
      fontsReady: false,
      imageReady: false,
    }),
    true
  );
});

test('getSplashScaleMode uses cover on portrait Android screens and contain-backdrop on wide screens', () => {
  assert.equal(getSplashScaleMode(412, 915), 'cover');
  assert.equal(getSplashScaleMode(390, 844), 'cover');
  assert.equal(getSplashScaleMode(360, 640), 'cover');
  assert.equal(getSplashScaleMode(600, 800), 'contain-backdrop');
  assert.equal(getSplashScaleMode(1440, 900), 'contain-backdrop');
  assert.equal(getSplashScaleMode(1024, 768), 'contain-backdrop');
});

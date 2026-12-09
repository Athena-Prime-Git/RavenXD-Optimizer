import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCombatScore,
  calculateTouchLatency,
  scalePointerDelta,
  PRESET_CONFIGS,
  generateAiRecommendation,
  getDefaultGames
} from './optimizer';

test('calculateCombatScore produces bounded score with boost and tournament bonuses', () => {
  const normalScore = calculateCombatScore({
    pointerSpeed: 50,
    touchSensitivity: 50,
    isBoosted: false,
    tournamentMode: false,
    batteryMode: 'balanced',
    ping: 30
  });
  assert.ok(normalScore >= 15 && normalScore <= 99);

  const boostedScore = calculateCombatScore({
    pointerSpeed: 50,
    touchSensitivity: 50,
    isBoosted: true,
    tournamentMode: true,
    batteryMode: 'performance',
    ping: 18
  });
  assert.ok(boostedScore > normalScore, 'Boosted score should be higher than normal score');
});

test('calculateTouchLatency decreases with higher sensitivity and rapid fire mode', () => {
  const standardLatency = calculateTouchLatency({
    touchSensitivity: 20,
    rapidFireMode: false,
    isBoosted: false,
    lowEndSurvival: false
  });

  const proLatency = calculateTouchLatency({
    touchSensitivity: 90,
    rapidFireMode: true,
    isBoosted: true,
    lowEndSurvival: false
  });

  assert.ok(proLatency < standardLatency, 'Pro settings should yield lower touch latency');
  assert.ok(proLatency >= 6.5, 'Latency should not go below hardware physical minimum');
});

test('scalePointerDelta accurately applies speed and aim acceleration', () => {
  const unaccelerated = scalePointerDelta(10, 10, 50, 0);
  assert.equal(unaccelerated.speedMultiplier, 1.5);
  assert.equal(unaccelerated.x, 15);
  assert.equal(unaccelerated.y, 15);

  const accelerated = scalePointerDelta(10, 10, 50, 50);
  assert.ok(accelerated.speedMultiplier > 1.5, 'Aim acceleration should scale up with motion');
});

test('PRESET_CONFIGS has all 5 sensitivity tiers', () => {
  const keys = Object.keys(PRESET_CONFIGS);
  assert.deepEqual(keys, ['LOW', 'NORMAL', 'HIGH', 'ULTRA', 'ESPORTS']);
  assert.equal(PRESET_CONFIGS.ESPORTS.touchSensitivity, 100);
  assert.equal(PRESET_CONFIGS.LOW.touchSensitivity, 25);
});

test('generateAiRecommendation adjusts profile based on device memory and cores', () => {
  const budgetRec = generateAiRecommendation({ deviceMemoryGb: 3, hardwareConcurrency: 4 });
  assert.equal(budgetRec.tier, 'Budget Performance');
  assert.equal(budgetRec.recommendedLowEnd, true);

  const esportsRec = generateAiRecommendation({ deviceMemoryGb: 12, hardwareConcurrency: 8 });
  assert.equal(esportsRec.tier, 'High-End Esports');
  assert.equal(esportsRec.recommendedLowEnd, false);
});

test('getDefaultGames includes Free Fire, Free Fire Max and PUBG Mobile', () => {
  const games = getDefaultGames();
  const gameNames = games.map(g => g.name);
  assert.ok(gameNames.includes('Free Fire'));
  assert.ok(gameNames.includes('Free Fire MAX'));
  assert.ok(gameNames.includes('PUBG Mobile'));
  assert.ok(gameNames.includes('COD Mobile'));
});

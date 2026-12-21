import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadModule } from './test-support.mjs';

const geoNav = loadModule('src/utils/geoNavigation.ts');
const gpxMod = loadModule('src/utils/gpxParser.ts', {
  dependencies: {
    './geoNavigation': geoNav,
  },
});
const tileMod = loadModule('src/utils/tileMath.ts');
const validatorMod = loadModule('src/utils/gpsValidator.ts', {
  dependencies: {
    './geoNavigation': geoNav,
  },
});

test('haversineMeters and initialBearingDeg compute accurate great-circle metrics', () => {
  // ~111.19 km per degree of latitude
  const distM = geoNav.haversineMeters(17.0, 78.0, 18.0, 78.0);
  assert.ok(distM > 111_000 && distM < 111_400, `Expected ~111.2km, got ${distM}`);

  const northBearing = geoNav.initialBearingDeg(17.0, 78.0, 18.0, 78.0);
  assert.ok(northBearing < 1 || northBearing > 359, `Expected ~0 deg, got ${northBearing}`);

  const eastBearing = geoNav.initialBearingDeg(17.0, 78.0, 17.0, 79.0);
  assert.ok(Math.abs(eastBearing - 90) < 1, `Expected ~90 deg, got ${eastBearing}`);
});

test('pickScaleBarStep selects nice metric labels', () => {
  const step = geoNav.pickScaleBarStep(17.42, 15, 80);
  assert.ok(step.meters > 0);
  assert.ok(step.pixels >= 24);
  assert.match(step.label, /(m|km)$/);
});

test('buildTrack, positionAtMeters, nearestArcMeters, decimateTrack, and nextTurnCue work end-to-end', () => {
  // L-shaped route: North 500m then East 500m
  const pts = [
    { lat: 17.4200, lon: 78.4100 },
    { lat: 17.4222, lon: 78.4100 },
    { lat: 17.4245, lon: 78.4100 },
    { lat: 17.4245, lon: 78.4125 },
    { lat: 17.4245, lon: 78.4150 },
  ];
  const track = gpxMod.buildTrack('L-Route', pts);
  assert.equal(track.points.length, 5);
  assert.ok(track.totalM > 900 && track.totalM < 1150, `Unexpected totalM=${track.totalM}`);

  const mid = gpxMod.positionAtMeters(track, track.totalM / 2);
  assert.ok(mid.lat > 17.422 && mid.lon >= 78.410);

  const near = gpxMod.nearestArcMeters(track, 17.4245, 78.4100);
  assert.ok(near.distanceToTrackM < 1);
  assert.ok(near.arcM > 400);

  const cue = gpxMod.nextTurnCue(track, 0, { lookaheadM: 1200, minAngleDeg: 25, smoothM: 40 });
  assert.ok(cue !== null, 'Expected a right turn cue at the corner');
  assert.ok(cue.turnAngleDeg > 60 && cue.turnAngleDeg < 120, `Expected ~90 deg right turn, got ${cue.turnAngleDeg}`);

  const dense = Array.from({ length: 1200 }, (_, i) => ({ lat: 17.4 + i * 0.0001, lon: 78.4 }));
  const thinned = gpxMod.decimateTrack(dense, 200);
  assert.ok(thinned.length <= 202);
  assert.deepEqual(thinned[thinned.length - 1], dense[dense.length - 1]);
});

test('tileMath deg2num / num2deg round-trip and corridor planning', () => {
  const lat = 17.4239;
  const lon = 78.4138;
  const zoom = 14;
  const { x, y } = tileMod.deg2num(lat, lon, zoom);
  const nw = tileMod.num2deg(x, y, zoom);
  const se = tileMod.num2deg(x + 1, y + 1, zoom);
  assert.ok(lat <= nw.lat && lat >= se.lat, 'lat must fall inside tile bounds');
  assert.ok(lon >= nw.lon && lon <= se.lon, 'lon must fall inside tile bounds');

  const corridor = tileMod.tilesAlongCorridor([{ lat, lon }], zoom, 1.0);
  assert.ok(corridor.length >= 1);
});

test('gpsValidator rejects invalid/null-island/future fixes and classifies freshness', () => {
  assert.equal(validatorMod.validateGpsCoordinate(0, 0).valid, false);
  assert.equal(validatorMod.validateGpsCoordinate(NaN, 78.4).valid, false);
  assert.equal(validatorMod.validateGpsCoordinate(95, 78.4).valid, false);
  assert.equal(validatorMod.validateGpsCoordinate(17.42, 78.41).valid, true);

  const now = 1_700_000_000_000;
  assert.equal(validatorMod.validateGpsTimestamp(now + 120_000, now).valid, false);
  assert.equal(validatorMod.validateGpsTimestamp(now - 5_000, now).valid, true);

  assert.equal(validatorMod.classifySignalFreshness(now - 5_000, true, false, now), 'live');
  assert.equal(validatorMod.classifySignalFreshness(now - 60_000, true, false, now), 'delayed');
  assert.equal(validatorMod.classifySignalFreshness(now - 400_000, true, false, now), 'stale');
  assert.equal(validatorMod.classifySignalFreshness(now - 5_000, true, true, now), 'offline');

  assert.equal(
    validatorMod.isPlausibleMovement(
      { lat: 17.42, lon: 78.41, timestampMs: now },
      { lat: 18.42, lon: 78.41, timestampMs: now + 1000 }
    ),
    false
  );
});

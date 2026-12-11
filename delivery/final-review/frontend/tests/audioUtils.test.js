import test from 'node:test';
import assert from 'node:assert/strict';
import { playbackTime, safeDuration, clampSeek } from '../src/player/audioUtils.js';

test('playback time handles invalid values and minute boundaries', () => {
  assert.equal(playbackTime(0), '0:00');
  assert.equal(playbackTime(61.9), '1:01');
  assert.equal(playbackTime(237.9), '3:57');
  assert.equal(playbackTime(Infinity), '0:00');
  assert.equal(playbackTime(-1), '0:00');
});
test('duration is finite and positive', () => {
  assert.equal(safeDuration(Infinity), 0);
  assert.equal(safeDuration(NaN), 0);
  assert.equal(safeDuration(0), 0);
  assert.equal(safeDuration(237), 237);
});
test('seeking stays within finite range', () => {
  assert.equal(clampSeek(400, 237), 237);
  assert.equal(clampSeek(-30, 237), 0);
  assert.equal(clampSeek(60, 237), 60);
  assert.equal(clampSeek(20, Infinity), 0);
});

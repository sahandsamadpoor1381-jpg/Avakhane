import test from 'node:test';
import assert from 'node:assert/strict';
import { nextQueueIndex, prepareQueue, repeatLabel, withoutQueueTrack } from '../src/player/playbackQueue.js';

const a = { id: 1, audio_url: '/api/tracks/1/stream/' };
const b = { id: 2, audio_url: '/api/tracks/2/stream/' };
const c = { id: 3, audio_url: '/api/tracks/3/stream/' };

test('queue ignores duplicates and non-playable items and preserves source order', () => {
  assert.deepEqual(prepareQueue([a, b, a, { id: 9 }, c], b), [a, b, c]);
  assert.deepEqual(prepareQueue([], b), [b]);
});
test('next and previous respect queue boundaries and wrap only when requested', () => {
  assert.equal(nextQueueIndex([a, b, c], b.id, 1), 2);
  assert.equal(nextQueueIndex([a, b, c], b.id, -1), 0);
  assert.equal(nextQueueIndex([a, b, c], c.id, 1), -1);
  assert.equal(nextQueueIndex([a, b, c], c.id, 1, true), 0);
  assert.equal(nextQueueIndex([a, b, c], a.id, -1, true), 2);
  assert.equal(nextQueueIndex([a, b], 123, 1, true), -1);
});
test('repeat labels describe the selected mode', () => {
  assert.equal(repeatLabel('off'), 'بدون تکرار');
  assert.equal(repeatLabel('all'), 'تکرار صف');
  assert.equal(repeatLabel('one'), 'تکرار همین اثر');
});

test('removing a deleted track from the playback queue keeps other tracks in order', () => {
  const original = [{ id: 11 }, { id: 12 }, { id: 13 }];
  const remaining = withoutQueueTrack(original, 12);
  assert.deepEqual(remaining.map((item) => item.id), [11, 13]);
  assert.equal(original.length, 3);
});

test('deleting a nonexistent track leaves the queue unchanged', () => {
  assert.deepEqual(withoutQueueTrack([{ id: 1 }], 9), [{ id: 1 }]);
  assert.deepEqual(withoutQueueTrack(null, 1), []);
});

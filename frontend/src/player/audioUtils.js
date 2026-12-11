/** Only finite, positive durations are seekable. Streams can report Infinity. */
export function safeDuration(value) {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function clampSeek(seconds, duration) {
  const limit = safeDuration(duration);
  return limit && Number.isFinite(seconds) ? Math.max(0, Math.min(seconds, limit)) : 0;
}

export function playbackTime(seconds) {
  const value = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const minutes = Math.floor(value / 60);
  const remainder = value % 60;
  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}

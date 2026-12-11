/** A queue contains unique playable tracks in the user's currently selected list. */
export function prepareQueue(tracks, selected) {
  const seen = new Set();
  const queue = [];
  for (const track of Array.isArray(tracks) ? tracks : []) {
    if (!track?.audio_url || track.id == null || seen.has(track.id)) continue;
    seen.add(track.id);
    queue.push(track);
  }
  if (selected?.audio_url && !seen.has(selected.id)) queue.push(selected);
  return queue;
}

export function nextQueueIndex(queue, activeId, direction = 1, wrap = false) {
  if (!queue.length) return -1;
  const position = queue.findIndex((item) => item.id === activeId);
  if (position === -1) return -1;
  const target = position + direction;
  if (target >= 0 && target < queue.length) return target;
  if (wrap) return (target + queue.length) % queue.length;
  return -1;
}

export function repeatLabel(mode) {
  return { off: 'بدون تکرار', all: 'تکرار صف', one: 'تکرار همین اثر' }[mode] || 'بدون تکرار';
}

/** Removing a deleted item must not mutate the existing playback order. */
export function withoutQueueTrack(queue, id) {
  if (!Array.isArray(queue)) return [];
  return queue.filter((item) => item?.id !== id);
}

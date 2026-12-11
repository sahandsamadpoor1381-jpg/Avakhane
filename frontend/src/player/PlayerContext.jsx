import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { clampSeek } from './audioUtils.js';
import { nextQueueIndex, prepareQueue, withoutQueueTrack } from './playbackQueue.js';

const PlayerContext = createContext(null);
const REPEAT_SEQUENCE = ['off', 'all', 'one'];

export function PlayerProvider({ children }) {
  const audioRef = useRef(null);
  const [track, setTrack] = useState(null);
  const [queue, setQueue] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [error, setError] = useState('');
  const [buffering, setBuffering] = useState(false);
  const [repeatMode, setRepeatMode] = useState('off');
  const [autoNext, setAutoNext] = useState(true);

  const beginTrack = useCallback((nextTrack) => {
    if (!nextTrack?.audio_url) return;
    setError('');
    setBuffering(true);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setTrack(nextTrack);
  }, []);

  const playTrack = useCallback((nextTrack, sourceTracks) => {
    if (!nextTrack?.audio_url) return;
    const audio = audioRef.current;
    if (track?.id === nextTrack.id && audio) {
      if (audio.paused) {
        if (audio.ended || (Number.isFinite(audio.duration) && audio.currentTime >= audio.duration)) audio.currentTime = 0;
        audio.play().catch(() => setError('پخش صوت امکان‌پذیر نیست. دوباره تلاش کن.'));
      } else audio.pause();
      return;
    }
    setQueue(prepareQueue(sourceTracks, nextTrack));
    beginTrack(nextTrack);
  }, [track?.id, beginTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!track || !audio) return;
    audio.load();
    audio.volume = volume;
    audio.play().catch(() => {
      setBuffering(false);
      setIsPlaying(false);
      setError('برای شروع پخش روی دکمه پخش بزن.');
    });
  }, [track?.id]); // Changing volume or queue must not restart playback.

  const closePlayer = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    setTrack(null);
    setQueue([]);
    setIsPlaying(false);
    setBuffering(false);
    setCurrentTime(0);
    setDuration(0);
    setError('');
  }, []);

  const removeFromQueue = useCallback((id) => {
    if (track?.id === id) {
      closePlayer();
      return;
    }
    setQueue((items) => withoutQueueTrack(items, id));
  }, [track?.id, closePlayer]);

  const seek = useCallback((seconds) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    audio.currentTime = clampSeek(seconds, duration);
    setCurrentTime(audio.currentTime);
  }, [duration]);

  const changeVolume = useCallback((value) => {
    const amount = Number(value);
    const next = Number.isFinite(amount) ? Math.max(0, Math.min(1, amount)) : 0.8;
    setVolume(next);
    if (audioRef.current) audioRef.current.volume = next;
  }, []);

  const skipNext = useCallback(() => {
    if (!track) return;
    const index = nextQueueIndex(queue, track.id, 1, repeatMode === 'all');
    if (index >= 0) {
      if (queue[index].id === track.id) {
        const audio = audioRef.current;
        if (audio) { audio.currentTime = 0; audio.play().catch(() => setError('پخش مجدد امکان‌پذیر نیست.')); }
      } else beginTrack(queue[index]);
    }
  }, [queue, track, repeatMode, beginTrack]);

  const skipPrevious = useCallback(() => {
    if (!track) return;
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    const index = nextQueueIndex(queue, track.id, -1, repeatMode === 'all');
    if (index >= 0) {
      if (queue[index].id === track.id) {
        if (audio) { audio.currentTime = 0; audio.play().catch(() => setError('پخش مجدد امکان‌پذیر نیست.')); }
      } else beginTrack(queue[index]);
    }
  }, [queue, track, repeatMode, beginTrack]);

  const onTrackEnded = useCallback(() => {
    setIsPlaying(false);
    setBuffering(false);
    if (!track) return;
    if (repeatMode === 'one') {
      const audio = audioRef.current;
      if (audio) {
        audio.currentTime = 0;
        audio.play().catch(() => setError('تکرار پخش امکان‌پذیر نیست.'));
      }
      return;
    }
    if (!autoNext) return;
    const index = nextQueueIndex(queue, track.id, 1, repeatMode === 'all');
    if (index < 0) return;
    if (queue[index].id === track.id) {
      const audio = audioRef.current;
      if (audio) { audio.currentTime = 0; audio.play().catch(() => setError('پخش مجدد امکان‌پذیر نیست.')); }
    } else beginTrack(queue[index]);
  }, [track, queue, repeatMode, autoNext, beginTrack]);

  const cycleRepeat = () => setRepeatMode((mode) => REPEAT_SEQUENCE[(REPEAT_SEQUENCE.indexOf(mode) + 1) % REPEAT_SEQUENCE.length]);
  const queuePosition = queue.findIndex((item) => item.id === track?.id);
  const hasNext = nextQueueIndex(queue, track?.id, 1, repeatMode === 'all') !== -1;
  const hasPrevious = nextQueueIndex(queue, track?.id, -1, repeatMode === 'all') !== -1;

  return (
    <PlayerContext.Provider value={{
      track, queue, queuePosition, hasNext, hasPrevious, isPlaying, currentTime, duration,
      volume, error, buffering, repeatMode, autoNext, audioRef, playTrack, closePlayer, removeFromQueue,
      skipNext, skipPrevious, onTrackEnded, cycleRepeat, setRepeatMode, setAutoNext, seek, changeVolume,
      setCurrentTime, setDuration, setIsPlaying, setError, setBuffering,
    }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const value = useContext(PlayerContext);
  if (!value) throw new Error('usePlayer must be used inside PlayerProvider');
  return value;
}

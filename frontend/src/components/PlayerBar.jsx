import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import Icon from './Icon.jsx';
import { usePlayer } from '../player/PlayerContext.jsx';
import { playbackTime, safeDuration } from '../player/audioUtils.js';
import { repeatLabel } from '../player/playbackQueue.js';

const REPEAT_OPTIONS = [
  { value: 'off', label: 'خاموش', icon: 'repeat' },
  { value: 'one', label: 'همین اثر', icon: 'repeatOne' },
  { value: 'all', label: 'کل صف', icon: 'repeat' },
];

function SoundBars({ playing }) {
  return <span className={`sonic-soundbars ${playing ? 'is-playing' : ''}`} aria-hidden="true"><i /><i /><i /><i /><i /></span>;
}

export default function PlayerBar() {
  const {
    track, queue, queuePosition, hasNext, hasPrevious, isPlaying, currentTime, duration,
    volume, error, buffering, repeatMode, autoNext, audioRef, playTrack, closePlayer,
    skipNext, skipPrevious, onTrackEnded, setRepeatMode, setAutoNext, seek, changeVolume,
    setCurrentTime, setDuration, setIsPlaying, setError, setBuffering,
  } = usePlayer();
  const [expanded, setExpanded] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const queueButtonRef = useRef(null);
  const optionsButtonRef = useRef(null);
  const expandButtonRef = useRef(null);
  const queuePanelRef = useRef(null);
  const settingsPanelRef = useRef(null);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 700px)').matches);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 700px)');
    const update = () => setIsMobile(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  // Mobile queue and settings act as modal bottom sheets, rather than
  // floating panels competing for the limited viewport height.
  useEffect(() => {
    if (!isMobile || (!queueOpen && !optionsOpen)) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const panel = queueOpen ? queuePanelRef.current : settingsPanelRef.current;
    panel?.querySelector('button')?.focus();
    return () => { document.body.style.overflow = previousOverflow; };
  }, [isMobile, queueOpen, optionsOpen]);

  const fullDuration = safeDuration(duration);
  const elapsed = Math.min(Math.max(0, currentTime), fullDuration || 0);
  const percent = fullDuration ? Math.min(100, (elapsed / fullDuration) * 100) : 0;

  useEffect(() => {
    if (!track) {
      setExpanded(false);
      setQueueOpen(false);
      setOptionsOpen(false);
    }
  }, [track]);

  useEffect(() => {
    if (!queueOpen && !optionsOpen && !expanded) return undefined;
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        if (queueOpen) { setQueueOpen(false); queueButtonRef.current?.focus(); }
        else if (optionsOpen) { setOptionsOpen(false); optionsButtonRef.current?.focus(); }
        else if (expanded) { setExpanded(false); expandButtonRef.current?.focus(); }
        return;
      }
      // Keep keyboard focus inside a visible mobile bottom sheet.
      if (event.key !== 'Tab' || !isMobile || (!queueOpen && !optionsOpen)) return;
      const panel = queueOpen ? queuePanelRef.current : settingsPanelRef.current;
      const controls = Array.from(panel?.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled)') || []);
      if (!controls.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
        event.preventDefault(); first.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [queueOpen, optionsOpen, expanded, isMobile]);

  function dismissPlayer() {
    setExpanded(false);
    setQueueOpen(false);
    setOptionsOpen(false);
    closePlayer();
  }
  function toggleQueue() {
    setOptionsOpen(false);
    setQueueOpen((old) => !old);
  }
  function toggleOptions() {
    setQueueOpen(false);
    setOptionsOpen((old) => !old);
  }
  function closeActivePanel() {
    if (queueOpen) { setQueueOpen(false); queueButtonRef.current?.focus(); }
    if (optionsOpen) { setOptionsOpen(false); optionsButtonRef.current?.focus(); }
  }

  return <>
    <audio
      ref={audioRef}
      src={track?.audio_url || undefined}
      preload="metadata"
      onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
      onLoadedMetadata={(event) => setDuration(safeDuration(event.currentTarget.duration))}
      onDurationChange={(event) => setDuration(safeDuration(event.currentTarget.duration))}
      onWaiting={() => setBuffering(true)}
      onStalled={() => setBuffering(true)}
      onCanPlay={() => setBuffering(false)}
      onPlaying={() => { setBuffering(false); setIsPlaying(true); setError(''); }}
      onPlay={() => { setIsPlaying(true); setError(''); }}
      onPause={() => setIsPlaying(false)}
      onEnded={onTrackEnded}
      onError={() => {
        if (track) { setIsPlaying(false); setBuffering(false); setError('فایل صوتی بارگذاری نشد. دوباره تلاش کن.'); }
      }}
    />
    {track && <>
      {(queueOpen || optionsOpen) && <button type="button" className="av-sheet-scrim"
        aria-label="بستن پنل پخش" tabIndex={-1} onClick={closeActivePanel} />}
      {queueOpen && <aside ref={queuePanelRef} className={`av-queue-panel ${expanded ? 'with-expanded-dock' : ''}`}
        id="av-queue-panel" role="dialog" aria-modal={isMobile} aria-labelledby="av-queue-title" dir="rtl">
        <div className="av-panel-heading">
          <div><span className="av-eyebrow">UP NEXT / QUEUE</span><h2 id="av-queue-title">صف پخش <small>{queue.length} اثر</small></h2></div>
          <button type="button" className="av-icon" onClick={() => { setQueueOpen(false); queueButtonRef.current?.focus(); }} aria-label="بستن صف پخش"><Icon name="close" /></button>
        </div>
        <div className="av-queue-list">
          {queue.map((item, index) => <button key={item.id} type="button"
            className={`av-queue-entry ${item.id === track.id ? 'is-current' : ''}`}
            onClick={() => { if (item.id !== track.id || !isPlaying) playTrack(item, queue); setQueueOpen(false); }}
            aria-current={item.id === track.id ? 'true' : undefined}>
            <span className="av-queue-number">{String(index + 1).padStart(2, '0')}</span>
            <span className="av-queue-art">{item.cover_url ? <img src={item.cover_url} alt="" /> : <Icon name="music" />}</span>
            <span className="av-queue-description"><strong>{item.title}</strong><small>{item.owner_username}</small></span>
            {item.id === track.id && <span className="av-queue-playing"><SoundBars playing={isPlaying} /></span>}
          </button>)}
        </div>
      </aside>}

      <section className={`av-dock ${expanded ? 'is-expanded' : ''}`} role="region" aria-label="پخش‌کننده سراسری آواخانه" dir="rtl">
        <div className="av-mobile-progress" style={{ '--progress': `${percent}%` }} aria-hidden="true" />
        <div className="av-dock-inner">
          <div className="av-now">
            <Link to={`/audio/${track.id}/`} className="av-cover" aria-label={`صفحه اثر ${track.title}`}>
              {track.cover_url ? <img src={track.cover_url} alt="" /> : <Icon name="music" size={26} />}
            </Link>
            <div className="av-track-info">
              <span className="av-kicker"><SoundBars playing={isPlaying} /> {track.kind === 'podcast' ? 'پادکست' : 'موسیقی'}</span>
              <Link to={`/audio/${track.id}/`} className="av-title" title={track.title}>{track.title}</Link>
              <small className="av-author">{track.owner_username}</small>
              <span className="av-position">{queuePosition >= 0 ? `${queuePosition + 1} از ${queue.length} در صف` : 'پخش یک اثر'}</span>
            </div>
          </div>

          <div className="av-controls">
            <div className="av-transport" dir="ltr">
              <button className="av-icon av-skip" type="button" onClick={skipPrevious} disabled={!hasPrevious && elapsed <= 3} aria-label="اثر قبلی" title="اثر قبلی"><Icon name="previous" size={21} /></button>
              <button className="av-play" type="button" onClick={() => playTrack(track)} aria-label={isPlaying ? 'مکث' : 'پخش'} title={isPlaying ? 'مکث' : 'پخش'}><Icon name={isPlaying ? 'pause' : 'play'} size={24} /></button>
              <button className="av-icon av-skip" type="button" onClick={skipNext} disabled={!hasNext} aria-label="اثر بعدی" title="اثر بعدی"><Icon name="next" size={21} /></button>
            </div>
            <div className="av-timeline" dir="ltr">
              <time>{playbackTime(elapsed)}</time>
              <input type="range" min="0" max={fullDuration || 1} step="0.1" value={elapsed} disabled={!fullDuration}
                style={{ '--progress': `${percent}%` }} aria-label="موقعیت پخش" onChange={(event) => seek(Number(event.target.value))} />
              <time>{playbackTime(fullDuration)}</time>
            </div>
            {(error || buffering) && <div className={`av-status ${error ? 'is-error' : ''}`} role={error ? 'alert' : 'status'}>{error || 'در حال دریافت صدا...'}</div>}
          </div>

          <div className="av-utilities">
            <div className="av-volume" dir="ltr">
              <button type="button" className="av-icon" onClick={() => changeVolume(volume === 0 ? 0.8 : 0)} aria-label={volume === 0 ? 'فعال کردن صدا' : 'بی‌صدا کردن'} title="صدا"><Icon name={volume === 0 ? 'mute' : 'volume'} size={19} /></button>
              <input type="range" min="0" max="1" step="0.05" value={volume} aria-label="حجم صدا" onChange={(event) => changeVolume(event.target.value)} style={{ '--progress': `${volume * 100}%` }} />
            </div>
            <button ref={optionsButtonRef} type="button" className={`av-tool av-settings-trigger ${optionsOpen ? 'is-active' : ''} ${repeatMode !== 'off' ? 'has-repeat' : ''}`} aria-expanded={optionsOpen} aria-controls={optionsOpen ? 'av-settings-panel' : undefined} aria-label={`تنظیمات پخش، ${repeatLabel(repeatMode)}`} onClick={toggleOptions} title="تنظیمات تکرار و پخش خودکار"><Icon name={repeatMode === 'one' ? 'repeatOne' : 'sliders'} size={19} /><span>حالت پخش</span></button>
            <button ref={queueButtonRef} type="button" className={`av-tool ${queueOpen ? 'is-active' : ''}`} aria-expanded={queueOpen} aria-controls={queueOpen ? 'av-queue-panel' : undefined} aria-label={`نمایش صف شامل ${queue.length} اثر`} onClick={toggleQueue} title="صف پخش"><Icon name="list" size={19} /><span>صف پخش</span><em>{queue.length}</em></button>
            <button type="button" className="av-icon av-close" aria-label="بستن کامل و قطع صدا" title="بستن پخش‌کننده" onClick={dismissPlayer}><Icon name="close" size={19} /></button>
          </div>

          <div className="av-mobile-quick">
            <button type="button" className="av-mobile-play" onClick={() => playTrack(track)} aria-label={isPlaying ? 'مکث' : 'پخش'}><Icon name={isPlaying ? 'pause' : 'play'} size={22} /></button>
            <button ref={expandButtonRef} type="button" className="av-icon" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} aria-label={expanded ? 'کوچک کردن پخش‌کننده' : 'نمایش کنترل‌های کامل پخش'}><Icon name="sliders" size={21} /></button>
            <button type="button" className="av-icon" onClick={dismissPlayer} aria-label="بستن پخش‌کننده و قطع صدا"><Icon name="close" size={19} /></button>
          </div>
        </div>

      </section>
      {optionsOpen && <aside ref={settingsPanelRef} className="av-settings-panel" id="av-settings-panel"
        role="dialog" aria-modal={isMobile} aria-labelledby="av-settings-title" dir="rtl">
          <div className="av-panel-heading">
            <div><span className="av-eyebrow">PLAYBACK SETTINGS</span><h2 id="av-settings-title">تنظیمات شنیدن</h2></div>
            <button type="button" className="av-icon" aria-label="بستن تنظیمات" onClick={() => { setOptionsOpen(false); optionsButtonRef.current?.focus(); }}><Icon name="close" /></button>
          </div>
          <p className="av-settings-label">حالت تکرار</p>
          <div className="av-repeat-options" role="group" aria-label="حالت تکرار">
            {REPEAT_OPTIONS.map((option) => <button key={option.value} className={repeatMode === option.value ? 'is-active' : ''} type="button" onClick={() => setRepeatMode(option.value)} aria-pressed={repeatMode === option.value}><Icon name={option.icon} size={17} /><span>{option.label}</span></button>)}
          </div>
          <button type="button" className={`av-autonext ${autoNext ? 'is-on' : ''}`} onClick={() => setAutoNext(!autoNext)} aria-pressed={autoNext}>
            <span className="av-auto-symbol"><Icon name="skipForward" size={21} /></span>
            <span className="av-auto-copy"><strong>پخش خودکار اثر بعدی</strong><small>{autoNext ? 'روشن · ادامه پخش از صف' : 'خاموش · توقف بعد از پایان'}</small></span>
            <span className="av-switch" aria-hidden="true"><i /></span>
          </button>
      </aside>}
    </>}
  </>;
}

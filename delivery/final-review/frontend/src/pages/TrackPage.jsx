import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { getTrack, getPlaylists, addToPlaylist } from '../api.js';
import LikeButton from '../components/LikeButton.jsx';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import { usePlayer } from '../player/PlayerContext.jsx';

export default function TrackPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [playlists, setPlaylists] = useState([]);
  const [playlistId, setPlaylistId] = useState('');
  const [playlistFeedback, setPlaylistFeedback] = useState('');
  const [savingPlaylist, setSavingPlaylist] = useState(false);
  const [track, setTrack] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { playTrack, track: activeTrack, isPlaying } = usePlayer();

  useEffect(() => {
    const controller = new AbortController();
    setTrack(null);
    setError('');
    setLoading(true);
    getTrack(id, controller.signal)
      .then(setTrack)
      .catch((e) => { if (e.name !== 'AbortError') setError(e.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id]);
  useEffect(() => {
    if (!user) { setPlaylists([]); return; }
    let active = true;
    getPlaylists().then((result) => { if (active) { setPlaylists(result.playlists); setPlaylistId(String(result.playlists[0]?.id ?? '')); } })
      .catch((reason) => { if (active) setPlaylistFeedback(reason.message); });
    return () => { active = false; };
  }, [user?.id]);
  async function addToSelectedPlaylist() {
    if (!playlistId) return;
    setSavingPlaylist(true); setPlaylistFeedback('');
    try { await addToPlaylist(playlistId, track.id); setPlaylistFeedback('اثر به پلی‌لیست اضافه شد.'); }
    catch (reason) { setPlaylistFeedback(reason.message); }
    finally { setSavingPlaylist(false); }
  }
  useEffect(() => {
    document.title = track ? `${track.title} | آواخانه` : 'آواخانه | کشف و شنیدن';
    return () => { document.title = 'آواخانه | کشف و شنیدن'; };
  }, [track]);

  if (loading) return <div className="shell detail-page" role="status">در حال بارگذاری اثر...</div>;
  if (error || !track) return <div className="shell detail-page"><h1>اثر در دسترس نیست</h1><p>{error}</p><Link to="/">بازگشت به کتابخانه</Link></div>;
  const active = activeTrack?.id === track.id && isPlaying;
  return (
    <div className="shell detail-page">
      <Link className="back-link" to="/#library">→ بازگشت به کتابخانه</Link>
      <div className="detail-layout">
        <div className="detail-cover">
          {track.cover_url ? <img src={track.cover_url} alt={`کاور ${track.title}`} /> : <div className="no-cover"><span>AVA</span></div>}
        </div>
        <div className="detail-info">
          <span className="eyebrow"><span className="status-dot" /> {track.kind_label} / {track.category.title}</span>
          <h1>{track.title}</h1>
          <p className="creator">منتشرکننده: <Link to={`/creators/${encodeURIComponent(track.owner_username)}/`}><strong>{track.owner_username}</strong></Link></p>
          {track.series && <p className="form-hint">مجموعه پادکست: <Link className="series-inline-link" to={`/podcasts/${track.series.id}/`}>{track.series.title}</Link></p>}
          {track.description && <p className="description">{track.description}</p>}
          <div className="sonic-detail-console">
            <div className="sonic-detail-heading"><span><span className="sonic-detail-dot" /> LISTEN IN AVAKHANEH</span><span>{track.kind === 'podcast' ? 'PODCAST' : 'MUSIC'} · AUDIO SESSION</span></div>
            <div className="sonic-detail-wave" aria-hidden="true">{[12,18,10,27,41,28,48,65,38,58,24,14,32,58,72,44,26,48,62,30,18,53,35,16,26,51,29,12,23,37,14,25,17,11].map((height, i) => <i key={i} style={{ height: `${height}%` }} />)}</div>
            <div className="sonic-detail-bottom"><div><strong>صدای انتخابی تو، همیشه همراهت.</strong><span>پخش هنگام جابه‌جایی بین صفحات ادامه پیدا می‌کند.</span></div><button type="button" className="sonic-detail-action" onClick={() => playTrack(track)} aria-label={active ? `مکث ${track.title}` : `پخش ${track.title}`}><Icon name={active ? 'pause' : 'play'} size={20} /> {active ? 'مکث پخش' : 'شروع شنیدن'}</button></div>
          </div>
          <div className="detail-interactions">
            <LikeButton id={track.id} />
            {user && <div className="add-to-playlist">
              {playlists.length ? <><label htmlFor="track-playlist-select">افزودن به پلی‌لیست</label>
                <select id="track-playlist-select" value={playlistId} onChange={(event) => setPlaylistId(event.target.value)}>{playlists.map((list) => <option key={list.id} value={list.id}>{list.title}</option>)}</select>
                <button type="button" disabled={savingPlaylist} onClick={addToSelectedPlaylist}>افزودن</button></>
                : <Link to="/playlists/">ساخت اولین پلی‌لیست</Link>}
              {playlistFeedback && <span role="status" className="form-hint">{playlistFeedback}</span>}
            </div>}
          </div>
          <p className="published">منتشرشده در {new Date(track.created_at).toLocaleDateString('fa-IR')}</p>
        </div>
      </div>
    </div>
  );
}

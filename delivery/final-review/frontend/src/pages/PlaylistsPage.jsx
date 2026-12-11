import { useCallback, useEffect, useState } from 'react';
import {
  addToPlaylist, createPlaylist, deletePlaylist, getPlaylist, getPlaylists,
  removeFromPlaylist, renamePlaylist,
} from '../api.js';
import TrackCard from '../components/TrackCard.jsx';

export default function PlaylistsPage() {
  const [lists, setLists] = useState([]);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async () => {
    const result = await getPlaylists();
    setLists(result.playlists);
    setSelected((current) => result.playlists.some((list) => list.id === current) ? current : (result.playlists[0]?.id ?? null));
  }, []);

  useEffect(() => {
    refresh().catch((reason) => setError(reason.message)).finally(() => setLoading(false));
  }, [refresh]);

  useEffect(() => {
    let active = true;
    setDetail(null);
    if (selected == null) return;
    getPlaylist(selected).then((result) => { if (active) setDetail(result); })
      .catch((reason) => { if (active) setError(reason.message); });
    return () => { active = false; };
  }, [selected]);

  async function create(event) {
    event.preventDefault(); setError(''); setNotice(''); setBusy(true);
    try {
      const created = await createPlaylist({ title: title.trim() });
      await refresh(); setSelected(created.id); setDetail(created); setTitle(''); setNotice('پلی‌لیست ساخته شد.');
    } catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }
  async function rename() {
    const next = window.prompt('نام جدید پلی‌لیست:', detail?.title);
    if (next === null) return;
    setError(''); setBusy(true);
    try { await renamePlaylist(selected, { title: next }); await refresh(); setDetail(await getPlaylist(selected)); }
    catch (reason) { setError(reason.message); } finally { setBusy(false); }
  }
  async function removeList() {
    if (!window.confirm('این پلی‌لیست حذف شود؟ فایل‌های اصلی حذف نمی‌شوند.')) return;
    setError(''); setBusy(true);
    try { await deletePlaylist(selected); setSelected(null); setDetail(null); await refresh(); }
    catch (reason) { setError(reason.message); } finally { setBusy(false); }
  }
  async function removeTrack(trackId) {
    setBusy(true); setError('');
    try { await removeFromPlaylist(selected, trackId); setDetail(await getPlaylist(selected)); }
    catch (reason) { setError(reason.message); } finally { setBusy(false); }
  }

  return (
    <section className="shell studio-page">
      <div className="studio-heading"><div><span className="kicker">COLLECTIONS</span><h1>پلی‌لیست‌های من</h1><p>مجموعه‌های شنیداری شخصی بساز.</p></div></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="form-success" role="status">{notice}</p>}
      <form className="playlist-create" onSubmit={create}>
        <label htmlFor="playlist-name">نام پلی‌لیست تازه</label>
        <input id="playlist-name" value={title} maxLength={100} required onChange={(event) => setTitle(event.target.value)} placeholder="مثلاً برای مطالعه" />
        <button type="submit" className="primary-action" disabled={busy}>ساخت پلی‌لیست</button>
      </form>
      {loading ? <p role="status">در حال بارگذاری...</p> : (
        <div className="playlist-layout">
          <aside className="playlist-sidebar" aria-label="پلی‌لیست‌ها">
            {lists.length === 0 && <p className="form-hint">هنوز پلی‌لیستی نداری.</p>}
            {lists.map((list) => <button key={list.id} type="button" className={`playlist-tab ${selected === list.id ? 'active' : ''}`} onClick={() => setSelected(list.id)}>{list.title}</button>)}
          </aside>
          <div className="playlist-content">
            {detail ? <>
              <div className="playlist-title"><h2>{detail.title}</h2><div className="playlist-actions"><button type="button" disabled={busy} onClick={rename}>تغییر نام</button><button type="button" disabled={busy} onClick={removeList}>حذف مجموعه</button></div></div>
              <p className="form-hint">برای افزودن اثر، به صفحه آن برو و «افزودن به پلی‌لیست» را انتخاب کن.</p>
              {!detail.tracks.length ? <div className="empty-state">این مجموعه هنوز اثری ندارد.</div>
                : <div className="track-grid">{detail.tracks.map((track) => <div key={track.id} className="playlist-track"><TrackCard track={track} queueTracks={detail.tracks} /><button disabled={busy} type="button" onClick={() => removeTrack(track.id)}>حذف از پلی‌لیست</button></div>)}</div>}
            </> : <div className="empty-state">یک پلی‌لیست انتخاب کن یا یکی بساز.</div>}
          </div>
        </div>
      )}
    </section>
  );
}

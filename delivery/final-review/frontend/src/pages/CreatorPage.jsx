import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { getCreator } from '../api.js';
import TrackCard from '../components/TrackCard.jsx';

export default function CreatorPage() {
  const { username } = useParams();
  const [creator, setCreator] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(''); setCreator(null);
    getCreator(username, controller.signal).then(setCreator)
      .catch((reason) => { if (reason.name !== 'AbortError') setError(reason.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [username]);
  return <section className="shell studio-page">
    {loading && <p role="status">در حال دریافت صفحه منتشرکننده...</p>}
    {error && <p role="alert" className="form-error">صفحه پیدا نشد. {error}</p>}
    {creator && <>
      <div className="studio-heading"><div><span className="kicker">CREATOR / منتشرکننده</span><h1>{creator.username}</h1><p>آثار عمومی این منتشرکننده</p></div></div>
      {creator.tracks.length ? <div className="track-grid">{creator.tracks.map((track) => <TrackCard track={track} queueTracks={creator.tracks} key={track.id} />)}</div>
        : <div className="empty-state">هنوز اثر عمومی ندارد.</div>}
    </>}
  </section>;
}

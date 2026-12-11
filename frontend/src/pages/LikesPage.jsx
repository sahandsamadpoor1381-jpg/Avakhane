import { useEffect, useState } from 'react';
import { getMyLikes } from '../api.js';
import { useLikes } from '../interactions/LikesContext.jsx';
import TrackCard from '../components/TrackCard.jsx';

export default function LikesPage() {
  const { likedIds, loading: likesLoading } = useLikes();
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    getMyLikes().then((result) => { if (active) setTracks(result.tracks); })
      .catch((reason) => { if (active) setError(reason.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const visible = tracks.filter((track) => likedIds.includes(track.id));
  return (
    <section className="shell studio-page">
      <div className="studio-heading"><div><span className="kicker">YOUR LIBRARY</span><h1>آثار پسندیده‌شده</h1><p>آثار مورد علاقه‌ات را یک‌جا بشنو.</p></div></div>
      {error && <p role="alert" className="form-error">{error}</p>}
      {loading || likesLoading ? <div className="empty-state" role="status">در حال دریافت...</div>
        : !visible.length ? <div className="empty-state">هنوز اثری پسندیده نشده است.</div>
        : <div className="track-grid">{visible.map((track) => <TrackCard key={track.id} track={track} queueTracks={visible} />)}</div>}
    </section>
  );
}

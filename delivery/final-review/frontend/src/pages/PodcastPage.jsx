import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { getPodcast } from '../api.js';
import TrackCard from '../components/TrackCard.jsx';

export default function PodcastPage() {
  const { id } = useParams();
  const [series, setSeries] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setSeries(null); setError('');
    getPodcast(id, controller.signal).then(setSeries)
      .catch((reason) => { if (reason.name !== 'AbortError') setError(reason.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id]);
  return <section className="shell studio-page">
    <Link to="/podcasts/" className="back-link">→ بازگشت به مجموعه‌ها</Link>
    {loading && <p role="status">در حال دریافت مجموعه...</p>}
    {error && <p role="alert" className="form-error">مجموعه در دسترس نیست. {error}</p>}
    {series && <>
      <div className="series-detail-heading"><span className="kicker">PODCAST SERIES</span><h1>{series.title}</h1>
        <p>{series.description || 'مجموعه‌ای از قسمت‌های شنیداری'}</p>
        <p className="series-meta">{series.episode_count} قسمت · <Link to={`/creators/${encodeURIComponent(series.owner_username)}/`}>توسط {series.owner_username}</Link></p>
      </div>
      <h2 className="series-subheading">قسمت‌ها به‌ترتیب انتشار</h2>
      <div className="track-grid">{series.episodes.map((track) => <TrackCard key={track.id} track={track} queueTracks={series.episodes} />)}</div>
    </>}
  </section>;
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { getPodcastSeries } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import TrackCard from '../components/TrackCard.jsx';
import Icon from '../components/Icon.jsx';

export default function PodcastsPage() {
  const { user } = useAuth();
  const [series, setSeries] = useState([]);
  const [standalone, setStandalone] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError('');
    getPodcastSeries(controller.signal)
      .then((result) => { setSeries(result.series || []); setStandalone(result.standalone_tracks || []); })
      .catch((reason) => { if (reason.name !== 'AbortError') setError(reason.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [retry]);

  const term = query.trim().toLocaleLowerCase('fa');
  const matches = (text) => String(text || '').toLocaleLowerCase('fa').includes(term);
  const visibleSeries = series.filter((item) => matches(`${item.title} ${item.owner_username} ${item.description}`));
  const visibleStandalone = standalone.filter((item) => matches(`${item.title} ${item.owner_username} ${item.description}`));
  const noResults = !loading && !error && !visibleSeries.length && !visibleStandalone.length;
  return <div className="podcast-discovery" dir="rtl">
    <section className="shell podcast-hero">
      <div className="podcast-hero-copy"><span className="podcast-overline"><Icon name="headphones" size={18} /> AVAKHANEH PODCASTS</span><h1>داستان‌هایی برای <em>شنیدن.</em></h1><p>از روایت‌های کوتاه تا مجموعه‌های چندقسمتی؛ صدای تازه‌ات را اینجا پیدا کن.</p><a href="#podcast-library" className="primary-action podcast-hero-cta">کشف پادکست‌ها <Icon name="arrowLeft" size={18} /></a></div>
      <div className="podcast-hero-art" aria-hidden="true"><div className="podcast-hero-disc"><Icon name="mic" size={66} /></div><span className="podcast-hero-note">VOICE / STORIES / IDEAS</span></div>
    </section>
    <section id="podcast-library" className="shell podcast-library">
      <div className="studio-section-intro"><div><span className="kicker">LISTEN & DISCOVER</span><h2>کتابخانه پادکست</h2><p>مجموعه‌ها و قسمت‌های مستقل را یک‌جا مرور کن.</p></div><div className="podcast-count">{series.length + standalone.length} عنوان</div></div>
      <div className="podcast-search-new"><Icon name="search" size={20} /><input type="search" aria-label="جستجوی پادکست" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جستجوی عنوان، سازنده یا موضوع..." maxLength={100} />{query && <button type="button" onClick={() => setQuery('')} aria-label="پاک‌کردن جستجو"><Icon name="close" size={17} /></button>}</div>
      {error && <div className="podcast-empty" role="alert"><Icon name="headphones" size={33} /><h2>دریافت پادکست‌ها ناموفق بود</h2><p>{error}</p><button className="secondary-action" onClick={() => setRetry((x) => x + 1)} type="button">تلاش دوباره</button></div>}
      {loading && <div className="podcast-empty" role="status">در حال دریافت پادکست‌ها...</div>}
      {!loading && !error && <>
        {visibleSeries.length > 0 && <section className="podcast-content-section"><div className="studio-section-intro"><div><span className="kicker">SHOWS</span><h2>مجموعه‌های چندقسمتی</h2></div></div><div className="series-grid podcast-series-grid">{visibleSeries.map((item) => <Link to={`/podcasts/${item.id}/`} key={item.id} className="series-card podcast-series-card"><span className="podcast-series-art"><Icon name="mic" size={40} /></span><span className="kicker">PODCAST SERIES</span><h3>{item.title}</h3><p>{item.description || 'مجموعه‌ای از قسمت‌های شنیداری'}</p><span className="series-meta">{item.episode_count} قسمت · {item.owner_username}</span><span className="podcast-series-view">مشاهده مجموعه <Icon name="arrowLeft" size={16} /></span></Link>)}</div></section>}
        {visibleStandalone.length > 0 && <section className="podcast-content-section"><div className="studio-section-intro"><div><span className="kicker">EPISODES</span><h2>قسمت‌های مستقل</h2><p>پادکست‌هایی که بدون مجموعه منتشر شده‌اند.</p></div></div><div className="track-grid podcast-track-grid">{visibleStandalone.map((track) => <TrackCard key={track.id} track={track} queueTracks={visibleStandalone} />)}</div></section>}
        {noResults && <div className="podcast-empty"><span className="podcast-empty-icon"><Icon name="mic" size={36} /></span><h2>{term ? 'موردی با این جستجو پیدا نشد' : 'هنوز پادکستی منتشر نشده است'}</h2><p>{term ? 'عنوان دیگری را جستجو کن یا عبارت را پاک کن.' : 'با انتشار یک قسمت مستقل یا ساخت مجموعه، این کتابخانه زنده می‌شود.'}</p><div className="podcast-empty-actions"><Link className="secondary-action" to="/?kind=music#library">کشف موسیقی</Link>{user && <Link className="primary-action" to="/studio/new/">انتشار اولین پادکست</Link>}</div></div>}
      </>}
    </section>
  </div>;
}

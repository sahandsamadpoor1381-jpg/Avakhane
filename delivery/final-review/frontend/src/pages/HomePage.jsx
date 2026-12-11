import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { getCategories, getTracks } from '../api.js';
import TrackCard from '../components/TrackCard.jsx';
import Icon from '../components/Icon.jsx';

export default function HomePage() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const kind = params.get('kind') || '';
  const query = params.get('q') || '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [draftSearch, setDraftSearch] = useState(query);
  const [categories, setCategories] = useState([]);
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const libraryRef = useRef(null);
  const location = useLocation();

  useEffect(() => setDraftSearch(query), [query]);
  useEffect(() => {
    const controller = new AbortController();
    setCategoryError('');
    getCategories(controller.signal).then(setCategories).catch((e) => { if (e.name !== 'AbortError') setCategoryError(e.message); });
    return () => controller.abort();
  }, [retryCount]);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setCatalog(null);
    setError('');
    getTracks({ query, category, kind, page }, controller.signal)
      .then(setCatalog)
      .catch((e) => { if (e.name !== 'AbortError') setError(e.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [category, kind, query, page, retryCount]);
  useEffect(() => {
    if (location.hash === '#library') libraryRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [location.hash, location.search]);

  function changeFilter(next) {
    const updated = new URLSearchParams(params);
    if (next === 'music') { updated.set('kind', 'music'); updated.delete('category'); }
    else if (next === 'podcast' || categories.some((item) => item.slug === next && item.title === 'پادکست')) { updated.set('kind', 'podcast'); updated.delete('category'); }
    else { updated.delete('kind'); if (next) updated.set('category', next); else updated.delete('category'); }
    updated.delete('page');
    setParams(updated);
  }
  function changePage(next) {
    const updated = new URLSearchParams(params);
    if (next <= 1) updated.delete('page'); else updated.set('page', String(next));
    setParams(updated);
  }
  function search(event) {
    event.preventDefault();
    const updated = new URLSearchParams(params);
    const value = draftSearch.trim();
    if (value) updated.set('q', value.slice(0, 100)); else updated.delete('q');
    updated.delete('page');
    setParams(updated);
  }

  return (
    <>
      <section className="hero shell">
        <div className="hero-copy">
          <span className="eyebrow"><span className="status-dot" /> کتابخانه‌ای برای صداها</span>
          <h1>هر صدا،<br /><em>دنیایی برای کشف.</em></h1>
          <p>از موسیقی تا روایت و پادکست؛ آواخانه جایی است برای شنیدن و پیدا کردن صداهایی که دوستشان داری.</p>
          <a className="hero-cta" href="#library">شروع شنیدن <span aria-hidden="true">←</span></a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="sound-disc" /><div className="sound-bars">{Array.from({ length: 10 }, (_, i) => <i key={i} />)}</div>
          <div className="hero-caption">FIND YOUR FREQUENCY <span>01 / 04</span></div>
        </div>
      </section>
      <section id="library" ref={libraryRef} className="library shell">
        <div className="section-heading">
          <div><span className="kicker">EXPLORE / اکتشاف</span><h2>{kind === 'music' ? 'موسیقی برای هر لحظه' : 'صداهایی برای تو'}</h2></div>
          <p>تازه‌ترین آثار، از موسیقی تا پادکست</p>
        </div>
        <form className="search-form" onSubmit={search} role="search">
          <label className="sr-only" htmlFor="search-q">جستجو در آثار</label>
          <input id="search-q" type="search" value={draftSearch} maxLength={100} placeholder="نام آهنگ، پادکست یا منتشرکننده..." onChange={(e) => setDraftSearch(e.target.value)} />
          <button type="submit">جستجو <span aria-hidden="true">↗</span></button>
        </form>
        {categoryError && <p className="form-error library-notice" role="status">دسته‌بندی‌ها بارگذاری نشدند. می‌توانی همچنان آثار را جستجو کنی. <button type="button" className="notice-retry" onClick={() => setRetryCount((value) => value + 1)}>تلاش دوباره</button></p>}
        <div className="category-filters" aria-label="دسته‌بندی آثار">
          <button className={`filter-pill ${!category && !kind ? 'active' : ''}`} onClick={() => changeFilter('')} type="button">همه آثار</button>
          {categories.map((item) => <button key={item.id} className={`filter-pill ${item.slug === 'podcast' || item.title === 'پادکست' ? (kind === 'podcast' ? 'active' : '') : item.slug === 'music' ? (kind === 'music' || category === 'music' ? 'active' : '') : (category === item.slug ? 'active' : '')}`} type="button" onClick={() => changeFilter(item.slug)}>{item.title}</button>)}
        </div>
        {error && <div className="empty-state" role="alert"><h3>خطایی رخ داد</h3><p>{error}</p><button type="button" className="retry" onClick={() => setRetryCount((value) => value + 1)}>تلاش دوباره</button></div>}
        {!error && loading && <div className="empty-state" role="status">در حال دریافت آثار...</div>}
        {!error && !loading && catalog?.results?.length > 0 && (
          <div className="track-grid">{catalog.results.map((track) => <TrackCard track={track} queueTracks={catalog.results} key={track.id} />)}</div>
        )}
        {!error && !loading && catalog?.results?.length === 0 && (
          <div className="empty-state"><span className="empty-symbol"><Icon name="headphones" size={34} /></span><h3>هنوز صدایی در این بخش نیست.</h3><p>جستجو یا دسته‌بندی دیگری امتحان کن.</p></div>
        )}
        {!error && !loading && catalog && (catalog.next || catalog.previous) && (
          <nav className="pagination" aria-label="صفحه‌بندی آثار">
            <button type="button" disabled={!catalog.previous} onClick={() => changePage(page - 1)}>صفحه قبل</button>
            <span>صفحه {page}</span>
            <button type="button" disabled={!catalog.next} onClick={() => changePage(page + 1)}>صفحه بعد</button>
          </nav>
        )}
      </section>
    </>
  );
}

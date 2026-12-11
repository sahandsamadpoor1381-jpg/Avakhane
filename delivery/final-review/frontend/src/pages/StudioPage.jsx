import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { deleteTrack, getMySeries, myTracks } from '../api.js';
import { usePlayer } from '../player/PlayerContext.jsx';
import Icon from '../components/Icon.jsx';

const STATUS_OPTIONS = [
  { value: 'all', label: 'همه آثار' },
  { value: 'published', label: 'منتشرشده' },
  { value: 'draft', label: 'پیش‌نویس' },
];

function labelKind(kind) {
  if (kind === 'podcast') return 'پادکست';
  if (kind === 'music') return 'موسیقی';
  return 'فایل صوتی';
}

function StudioArtwork({ track, size = 'regular' }) {
  return <span className={`creator-artwork ${size === 'large' ? 'is-large' : ''}`}>
    {track?.cover_url ? <img src={track.cover_url} alt="" /> : <Icon name="disc" size={size === 'large' ? 42 : 21} />}
  </span>;
}

export default function StudioPage() {
  const [tracks, setTracks] = useState([]);
  const [seriesCount, setSeriesCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removingId, setRemovingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [kindFilter, setKindFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [retry, setRetry] = useState(0);
  const { playTrack, track: activeTrack, isPlaying, removeFromQueue } = usePlayer();

  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    myTracks()
      .then((rows) => { if (active) setTracks(rows); })
      .catch((reason) => { if (active) setError(reason.message); })
      .finally(() => { if (active) setLoading(false); });
    getMySeries()
      .then((result) => { if (active) setSeriesCount(result.series.length); })
      .catch(() => { if (active) setSeriesCount(null); });
    return () => { active = false; };
  }, [retry]);

  const published = useMemo(() => tracks.filter((item) => item.status === 'published'), [tracks]);
  const drafts = tracks.filter((item) => item.status === 'draft');
  const latest = published.reduce((candidate, item) => (!candidate || item.id > candidate.id ? item : candidate), null);
  const metrics = [
    { label: 'کل آثار', value: tracks.length, icon: 'disc', detail: 'موسیقی و پادکست' },
    { label: 'منتشرشده', value: published.length, icon: 'check', detail: 'قابل شنیدن برای همه' },
    { label: 'پیش‌نویس‌ها', value: drafts.length, icon: 'edit', detail: 'فقط در استودیوی تو' },
    { label: 'مجموعه‌ها', value: seriesCount ?? '—', icon: 'layers', detail: 'مجموعه‌های پادکست' },
  ];
  const filtered = useMemo(() => tracks.filter((item) => {
    const statusMatches = statusFilter === 'all' || item.status === statusFilter;
    const kindMatches = kindFilter === 'all' || item.kind === kindFilter;
    const textMatches = `${item.title} ${item.description || ''} ${item.category?.title || ''}`
      .toLocaleLowerCase('fa').includes(search.trim().toLocaleLowerCase('fa'));
    return statusMatches && kindMatches && textMatches;
  }).sort((a, b) => sort === 'oldest' ? a.id - b.id : b.id - a.id), [tracks, statusFilter, kindFilter, search, sort]);

  async function remove(item) {
    if (!window.confirm(`اثر «${item.title}» حذف شود؟ این عمل قابل بازگشت نیست.`)) return;
    setRemovingId(item.id); setError('');
    try {
      await deleteTrack(item.id);
      removeFromQueue(item.id);
      setTracks((previous) => previous.filter((track) => track.id !== item.id));
    } catch (reason) { setError(reason.message); }
    finally { setRemovingId(null); }
  }

  return <section className="shell creator-studio" dir="rtl">
    <div className="creator-heading">
      <div>
        <span className="creator-overline"><span className="creator-small-dot" /> CREATOR CONTROL ROOM / استودیو</span>
        <h1>جایی که صدا <em>شکل می‌گیرد.</em></h1>
        <p>اینجا فضای شخصی تو برای آماده‌سازی، انتشار و مدیریت آثار صوتی است.</p>
      </div>
      <div className="creator-heading-actions">
        <Link to="/studio/series/" className="creator-secondary-cta"><Icon name="layers" size={18} /> مجموعه‌های پادکست</Link>
        <Link to="/studio/new/" className="creator-primary-cta"><Icon name="plus" size={18} /> انتشار اثر <Icon name="arrowUpRight" size={16} /></Link>
      </div>
    </div>

    <div className="creator-overview" aria-label="نمای کلی استودیوی من">
      <div className="creator-record-card">
        <span className="creator-record-caption">YOUR CREATIVE SPACE <span>01 / STUDIO</span></span>
        <div className="creator-record-center" aria-hidden="true"><div className="creator-vinyl-disc"><div className="creator-vinyl-hole"><Icon name="music" size={30} /></div></div></div>
        <div className="creator-record-bottom"><strong>صدای بعدی از تو شروع می‌شود.</strong><span>یک ایده. یک فایل. یک انتشار.</span></div>
      </div>
      <div className="creator-metrics">
        <div className="creator-metrics-intro"><span className="creator-overline">AT A GLANCE</span><strong>نمای کلی آثار</strong><span>بر اساس اطلاعات واقعی حساب تو</span></div>
        <div className="creator-metrics-grid">
          {metrics.map((metric) => <div className="creator-metric" key={metric.label}>
            <span className="creator-metric-icon"><Icon name={metric.icon} size={18} /></span>
            <div className="creator-metric-body"><strong>{loading ? '—' : metric.value}</strong><span>{metric.label}</span><small>{metric.detail}</small></div>
          </div>)}
        </div>
      </div>
      <div className="creator-latest-card">
        <div className="creator-latest-top"><span className="creator-overline">LATEST RELEASE</span><Icon name="arrowUpRight" size={18} /></div>
        {latest ? <>
          <StudioArtwork track={latest} size="large" />
          <div className="creator-latest-info"><span>{labelKind(latest.kind)} · آخرین انتشار</span><strong title={latest.title}>{latest.title}</strong></div>
          <button className="creator-latest-play" type="button" onClick={() => playTrack(latest, published)}><Icon name={activeTrack?.id === latest.id && isPlaying ? 'pause' : 'play'} size={18} /> {activeTrack?.id === latest.id && isPlaying ? 'مکث' : 'پخش سریع'}</button>
        </> : <div className="creator-latest-empty"><Icon name="headphones" size={27} /><strong>هنوز انتشار عمومی نداری</strong><span>اولین اثر منتشرشده اینجا نمایش داده می‌شود.</span></div>}
      </div>
    </div>

    <div className="creator-content-grid">
      <div className="creator-library">
        <div className="creator-section-head"><div><span className="creator-overline">CONTENT LIBRARY / 02</span><h2>مدیریت آثار</h2><p>ویرایش، پخش، فیلتر و مدیریت محتوای منتشرشده و پیش‌نویس‌ها.</p></div><span className="creator-count">{filtered.length} اثر</span></div>
        <div className="creator-filterbar">
          <div className="creator-status-tabs" role="group" aria-label="فیلتر وضعیت انتشار">
            {STATUS_OPTIONS.map((option) => <button key={option.value} type="button" className={statusFilter === option.value ? 'is-active' : ''} onClick={() => setStatusFilter(option.value)} aria-pressed={statusFilter === option.value}>{option.label}</button>)}
          </div>
          <div className="creator-filter-actions">
            <label className="creator-search"><Icon name="search" size={18} /><input value={search} type="search" maxLength={100} onChange={(event) => setSearch(event.target.value)} placeholder="جستجوی آثار..." aria-label="جستجو در آثار من" /></label>
            <label className="creator-select-wrap"><span className="sr-only">نوع اثر</span><select aria-label="نوع اثر" value={kindFilter} onChange={(event) => setKindFilter(event.target.value)}><option value="all">همه نوع‌ها</option><option value="music">موسیقی</option><option value="podcast">پادکست</option><option value="other">سایر</option></select></label>
            <label className="creator-select-wrap"><span className="sr-only">مرتب‌سازی</span><select aria-label="مرتب‌سازی" value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">جدیدترین</option><option value="oldest">قدیمی‌ترین</option></select></label>
          </div>
        </div>
        {error && <div role="alert" className="creator-feedback is-error">{error}<button type="button" onClick={() => setRetry((n) => n + 1)}>تلاش مجدد</button></div>}
        {loading && <div role="status" className="creator-feedback">در حال دریافت آثار...</div>}
        {!loading && !error && tracks.length === 0 && <div className="creator-empty"><span className="creator-empty-icon"><Icon name="upload" size={26} /></span><strong>استودیویت آماده اولین انتشار است.</strong><p>اولین فایل MP3 را اضافه کن تا مدیریت آثار را همین‌جا شروع کنی.</p><Link className="creator-primary-cta" to="/studio/new/">انتشار اولین اثر <Icon name="arrowLeft" size={16} /></Link></div>}
        {!loading && !error && tracks.length > 0 && filtered.length === 0 && <div className="creator-empty"><Icon name="search" size={30} /><strong>اثری با این فیلترها پیدا نشد</strong><p>نوع، وضعیت یا متن جستجو را تغییر بده.</p><button className="creator-secondary-cta" type="button" onClick={() => { setSearch(''); setKindFilter('all'); setStatusFilter('all'); }}>پاک‌کردن فیلترها</button></div>}
        {!loading && !error && filtered.length > 0 && <div className="creator-track-table">
          <div className="creator-table-head" aria-hidden="true"><span>اثر / سازنده</span><span>وضعیت</span><span>دسته‌بندی</span><span>مدیریت</span></div>
          {filtered.map((item) => <article key={item.id} className="creator-track-entry">
            <div className="creator-entry-title"><StudioArtwork track={item} /><div><strong title={item.title}>{item.title}</strong><small>{labelKind(item.kind)} · {item.owner_username || 'شما'}</small></div></div>
            <span className={`creator-status ${item.status === 'published' ? 'is-published' : 'is-draft'}`}><i />{item.status === 'published' ? 'منتشرشده' : 'پیش‌نویس'}</span>
            <span className="creator-entry-category">{item.category?.title || 'بدون دسته‌بندی'}</span>
            <div className="creator-entry-actions">
              {item.status === 'published' && <button type="button" className="creator-play-entry" onClick={() => playTrack(item, published)} aria-label={`پخش ${item.title}`} title="پخش"><Icon name={activeTrack?.id === item.id && isPlaying ? 'pause' : 'play'} size={17} /></button>}
              <Link to={`/studio/${item.id}/edit/`} className="creator-edit-entry" aria-label={`ویرایش ${item.title}`} title="ویرایش"><Icon name="edit" size={17} /><span>ویرایش</span></Link>
              {item.status === 'published' && <Link to={`/audio/${item.id}/`} className="creator-view-entry" aria-label={`مشاهده ${item.title}`} title="مشاهده"><Icon name="eye" size={17} /></Link>}
              <button type="button" className="creator-delete-entry" disabled={removingId === item.id} onClick={() => remove(item)} title="حذف" aria-label={`حذف ${item.title}`}><Icon name="trash" size={17} /></button>
            </div>
          </article>)}
        </div>}
      </div>
      <aside className="creator-side" aria-label="ابزارهای استودیو">
        <div className="creator-side-heading"><span className="creator-overline">YOUR SHORTCUTS</span><h3>دسترسی سریع</h3></div>
        <Link to="/studio/new/" className="creator-side-action"><span className="creator-side-icon"><Icon name="upload" size={21} /></span><span><strong>آپلود اثر جدید</strong><small>موسیقی یا قسمت پادکست</small></span><Icon name="arrowLeft" size={17} /></Link>
        <Link to="/studio/series/" className="creator-side-action"><span className="creator-side-icon"><Icon name="folder" size={21} /></span><span><strong>مجموعه‌های پادکست</strong><small>ساخت و مدیریت قسمت‌ها</small></span><Icon name="arrowLeft" size={17} /></Link>
        <Link to="/profile/" className="creator-side-action"><span className="creator-side-icon"><Icon name="user" size={21} /></span><span><strong>پروفایل من</strong><small>ویرایش مشخصات سازنده</small></span><Icon name="arrowLeft" size={17} /></Link>
        <div className="creator-side-note"><span className="creator-overline">PUBLISHING TIP</span><Icon name="sparkles" size={24} /><strong>برای بهتر دیده‌شدن اثر</strong><p>یک عنوان روشن، کاور خوانا و دسته‌بندی درست انتخاب کن؛ پیش‌نویس‌ها را قبل از انتشار گوش بده.</p></div>
      </aside>
    </div>
  </section>;
}

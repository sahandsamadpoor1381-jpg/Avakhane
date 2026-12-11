import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { createSeries, deleteSeries, getMySeries, updateSeries } from '../api.js';

export default function SeriesStudioPage() {
  const [series, setSeries] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const result = await getMySeries();
    setSeries(result.series);
  }, []);
  useEffect(() => { load().catch((e) => setError(e.message)).finally(() => setLoading(false)); }, [load]);

  function reset() { setEditingId(null); setTitle(''); setDescription(''); }
  function edit(item) { setEditingId(item.id); setTitle(item.title); setDescription(item.description); setError(''); setNotice(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const data = { title: title.trim(), description: description.trim() };
      if (editingId) await updateSeries(editingId, data); else await createSeries(data);
      await load(); reset(); setNotice('مجموعه ذخیره شد. اکنون می‌توانی هنگام انتشار پادکست آن را انتخاب کنی.');
    } catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }
  async function remove(item) {
    if (!window.confirm(`مجموعه «${item.title}» حذف شود؟ قسمت‌ها حذف نمی‌شوند.`)) return;
    setBusy(true); setError(''); setNotice('');
    try { await deleteSeries(item.id); await load(); if (editingId === item.id) reset(); setNotice('مجموعه حذف شد؛ فایل‌های صوتی باقی ماندند.'); }
    catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }
  return <section className="shell studio-page">
    <Link className="back-link" to="/studio/">→ بازگشت به استودیو</Link>
    <div className="studio-heading"><div><span className="kicker">CREATOR / PODCASTS</span><h1>مجموعه‌های پادکست من</h1><p>قسمت‌های مرتبط را در یک مجموعه منتشر کن.</p></div></div>
    {error && <p role="alert" className="form-error">{error}</p>}
    {notice && <p role="status" className="form-success">{notice}</p>}
    <form className="stack-form series-form" onSubmit={submit}>
      <label>نام مجموعه<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required placeholder="مثلاً قصه‌های شب" /></label>
      <label>توضیحات<textarea rows="3" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={5000} /></label>
      <div className="series-form-actions"><button className="primary-action" type="submit" disabled={busy}>{busy ? 'در حال ذخیره...' : editingId ? 'ذخیره تغییرات' : 'ایجاد مجموعه'}</button>{editingId && <button type="button" className="secondary-action" onClick={reset}>انصراف</button>}</div>
    </form>
    <h2 className="series-subheading">مجموعه‌های من</h2>
    {loading ? <p role="status">در حال دریافت مجموعه‌ها...</p> : series.length === 0 ? <div className="empty-state">هنوز مجموعه‌ای نساخته‌ای.</div> : <div className="series-grid">
      {series.map((item) => <article className="series-card" key={item.id}>
        <span className="kicker">PODCAST SERIES</span><h3>{item.title}</h3><p>{item.description}</p><p className="series-meta">{item.episode_count} قسمت (شامل پیش‌نویس‌ها)</p>
        <div className="studio-actions"><button type="button" disabled={busy} onClick={() => edit(item)}>ویرایش</button><button type="button" disabled={busy} onClick={() => remove(item)}>حذف مجموعه</button><Link to="/studio/new/">انتشار قسمت</Link></div>
      </article>)}
    </div>}
  </section>;
}

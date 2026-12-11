import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { createTrack, getCategories, getMySeries, myTrack, updateTrack } from '../api.js';
import FilePicker from '../components/FilePicker.jsx';

const empty = { title: '', description: '', kind: 'music', status: 'draft', category: '', series: '' };

export default function TrackEditorPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [categories, setCategories] = useState([]);
  const [seriesList, setSeriesList] = useState([]);
  const [audio, setAudio] = useState(null);
  const [cover, setCover] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    Promise.all([getCategories(), getMySeries(), isEdit ? myTrack(id) : Promise.resolve(null)])
      .then(([list, seriesResult, existing]) => {
        if (!active) return;
        setCategories(list);
        setSeriesList(seriesResult.series);
        if (existing) setForm({ title: existing.title, description: existing.description, kind: existing.kind, status: existing.status, category: String(existing.category.id), series: String(existing.series?.id ?? '') });
        else if (list.length) {
          const preferred = list.find((item) => item.slug === 'music') || list.find((item) => item.slug !== 'podcast') || list[0];
          setForm((old) => ({ ...old, category: String(preferred.id) }));
        }
      }).catch((reason) => { if (active) setError(reason.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, isEdit]);

  function changeKind(nextKind) {
    const podcastCategory = categories.find((item) => item.slug === 'podcast' || item.title === 'پادکست');
    const musicCategory = categories.find((item) => item.slug === 'music');
    const selectedCategory = categories.find((item) => String(item.id) === String(form.category));
    let category = form.category;
    if (nextKind === 'podcast' && podcastCategory && (!selectedCategory || selectedCategory.slug === 'music')) category = String(podcastCategory.id);
    if (nextKind !== 'podcast' && selectedCategory?.slug === 'podcast' && musicCategory) category = String(musicCategory.id);
    setForm((old) => ({ ...old, kind: nextKind, category, series: nextKind === 'podcast' ? old.series : '' }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (!isEdit && !audio) { setError('ابتدا فایل صوتی MP3 انتخاب کنید.'); return; }
    if (audio && audio.size > 50 * 1024 * 1024) { setError('حجم MP3 بیشتر از ۵۰ MiB مجاز است.'); return; }
    if (cover && cover.size > 3 * 1024 * 1024) { setError('حجم تصویر بیشتر از ۳ MiB مجاز است.'); return; }
    setBusy(true);
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, key === 'series' && form.kind !== 'podcast' ? '' : value));
    if (audio && !isEdit) data.append('audio_file', audio);
    if (cover) data.append('cover', cover);
    try {
      if (isEdit) await updateTrack(id, data); else await createTrack(data);
      navigate('/studio/', { replace: true });
    } catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }

  return (
    <div className="shell form-page"><div className="form-panel wide-panel">
      <Link to="/studio/" className="back-link">→ بازگشت به استودیو</Link>
      <span className="kicker">PUBLISH / انتشار</span>
      <h1>{isEdit ? 'ویرایش اثر' : 'صدای تازه منتشر کن'}</h1>
      <p className="form-intro">فقط فایل صوتی و تصویر مجاز خودت را بارگذاری کن.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <div role="status">در حال آماده‌سازی فرم...</div> : <form className="stack-form" onSubmit={submit}>
        <label>عنوان اثر<input required maxLength={160} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
        <label>توضیحات<textarea rows="4" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={5000} /></label>
        <div className="form-columns"><label>نوع اثر<select value={form.kind} onChange={(e) => changeKind(e.target.value)}><option value="music">موسیقی</option><option value="podcast">پادکست</option><option value="other">سایر</option></select></label>
          <label>دسته‌بندی (موضوع اثر)<select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option value="">انتخاب کنید</option>{categories.map((item) => <option value={item.id} key={item.id}>{item.title}</option>)}</select></label></div>
        <p className="form-hint">«نوع اثر» تعیین می‌کند فایل در بخش موسیقی یا پادکست‌ها دیده شود؛ «دسته‌بندی» موضوع آن است. برای پادکست، دسته «پادکست» هم در دسترس است.</p>
        {form.kind === 'podcast' && <label>مجموعه پادکست (اختیاری)
          <select value={form.series} onChange={(e) => setForm({ ...form, series: e.target.value })}>
            <option value="">بدون مجموعه</option>
            {seriesList.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
          <span className="form-hint">برای ایجاد مجموعه جدید، از <Link className="series-inline-link" to="/studio/series/">مدیریت مجموعه‌ها</Link> استفاده کن.</span>
        </label>}
        <label>وضعیت انتشار<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="draft">پیش‌نویس (در فهرست عمومی نمایش داده نشود)</option><option value="published">منتشرشده</option></select></label>
        {!isEdit && <FilePicker label="فایل صوتی MP3" kind="audio" file={audio} onChange={setAudio} required accept=".mp3,audio/mpeg" maxBytes={50 * 1024 * 1024} />}
        {isEdit && <p className="form-hint">برای تغییر فایل اصلی صوتی، یک اثر جدید بساز. فایل فعلی بدون تغییر باقی می‌ماند.</p>}
        <FilePicker label="تصویر کاور (JPEG، PNG یا WebP)" kind="image" file={cover} onChange={setCover} accept="image/jpeg,image/png,image/webp" maxBytes={3 * 1024 * 1024} />
        <p className="form-hint">فایل پیش‌نویس فقط برای صاحب اثر و مدیر از طریق مسیر کنترل‌شده قابل دریافت است.</p>
        <button type="submit" className="primary-action" disabled={busy || !categories.length}>{busy ? 'در حال ذخیره... فایل‌های بزرگ ممکن است کمی طول بکشند.' : isEdit ? 'ذخیره تغییرات' : 'ثبت اثر'}</button>
      </form>}
    </div></div>
  );
}

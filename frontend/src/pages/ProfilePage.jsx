import { useState } from 'react';
import { useAuth } from '../auth/AuthContext.jsx';

export default function ProfilePage() {
  const { user, editProfile } = useAuth();
  const [form, setForm] = useState({ first_name: user?.first_name ?? '', last_name: user?.last_name ?? '', email: user?.email ?? '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError(''); setSaved(false);
    try {
      await editProfile(form);
      setSaved(true);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  return (
    <div className="shell form-page">
      <div className="form-panel">
        <span className="kicker">PROFILE / پروفایل</span>
        <h1>اطلاعات من</h1>
        <p className="form-intro">نام کاربری: <strong dir="ltr">{user.username}</strong></p>
        {error && <p className="form-error" role="alert">{error}</p>}
        {saved && <p className="form-success" role="status">اطلاعات با موفقیت ذخیره شد.</p>}
        <form className="stack-form" onSubmit={submit}>
          <label>نام<input value={form.first_name} maxLength={150} autoComplete="given-name" onChange={(e) => setForm({ ...form, first_name: e.target.value })} /></label>
          <label>نام خانوادگی<input value={form.last_name} maxLength={150} autoComplete="family-name" onChange={(e) => setForm({ ...form, last_name: e.target.value })} /></label>
          <label>ایمیل<input type="email" maxLength={254} dir="ltr" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <button className="primary-action" disabled={busy}>{busy ? 'در حال ذخیره...' : 'ذخیره تغییرات'}</button>
        </form>
      </div>
    </div>
  );
}

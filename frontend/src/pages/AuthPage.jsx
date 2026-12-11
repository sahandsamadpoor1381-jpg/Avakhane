import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthContext.jsx';

export default function AuthPage({ mode }) {
  const { user, login, signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: '', email: '', password: '', password_confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  if (user) return <Navigate to="/studio/" replace />;

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isRegister) await signup(form); else await login(form);
      const intended = location.state?.from;
      navigate(typeof intended === 'string' && intended.startsWith('/') && !intended.startsWith('//') ? intended : '/studio/', { replace: true });
    } catch (reason) {
      setError(reason.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="shell form-page">
      <div className="form-panel">
        <span className="kicker">AVAKHANEH / ACCOUNT</span>
        <h1>{isRegister ? 'عضویت در آواخانه' : 'ورود به آواخانه'}</h1>
        <p className="form-intro">{isRegister ? 'حساب بساز و صداهای خودت را منتشر کن.' : 'برای مدیریت آثار و پروفایل وارد شو.'}</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <form onSubmit={submit} className="stack-form">
          <label>نام کاربری<input name="username" required minLength={3} maxLength={150} autoComplete="username" value={form.username} onChange={change} placeholder="نام کاربری انگلیسی" /></label>
          {isRegister && <label>ایمیل (اختیاری)<input name="email" type="email" autoComplete="email" maxLength={254} value={form.email} onChange={change} placeholder="name@example.com" dir="ltr" /></label>}
          <label>رمز عبور<input name="password" required type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={form.password} onChange={change} /></label>
          {isRegister && <label>تکرار رمز عبور<input name="password_confirm" required type="password" autoComplete="new-password" value={form.password_confirm} onChange={change} /></label>}
          <button className="primary-action" type="submit" disabled={busy}>{busy ? 'در حال پردازش...' : isRegister ? 'ساخت حساب' : 'ورود به حساب'}</button>
        </form>
        <p className="form-switch">{isRegister ? 'قبلاً حساب ساخته‌ای؟' : 'هنوز حساب نداری؟'} <Link to={isRegister ? '/login/' : '/register/'}>{isRegister ? 'ورود' : 'ثبت‌نام'}</Link></p>
      </div>
    </div>
  );
}

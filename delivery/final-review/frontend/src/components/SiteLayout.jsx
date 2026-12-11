import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { useEffect, useRef, useState } from 'react';
import PlayerBar from './PlayerBar.jsx';
import Icon from './Icon.jsx';
import { usePlayer } from '../player/PlayerContext.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

const primaryLinks = [
  { to: '/#library', label: 'کشف صداها', subtitle: 'EXPLORE', icon: 'search', key: 'discover' },
  { to: '/?kind=music#library', label: 'موسیقی', subtitle: 'MUSIC', icon: 'music', key: 'music' },
  { to: '/podcasts/', label: 'پادکست‌ها', subtitle: 'PODCASTS', icon: 'headphones', key: 'podcasts' },
];

export default function SiteLayout() {
  const { track, isPlaying, closePlayer } = usePlayer();
  const { user, loading, logout } = useAuth();
  const [error, setError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const admin = import.meta.env.DEV ? 'http://127.0.0.1:8000/admin/' : '/admin/';
  const params = new URLSearchParams(location.search);
  const currentNav = location.pathname.startsWith('/podcasts/') ? 'podcasts'
    : location.pathname === '/' && params.get('kind') === 'music' ? 'music'
    : location.pathname === '/' ? 'discover' : null;

  useEffect(() => { setMenuOpen(false); }, [location.pathname, location.hash, location.search]);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const dismiss = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [menuOpen]);

  async function handleLogout() {
    setError('');
    try {
      await logout();
      closePlayer(); // Do not continue streaming a protected draft after sign-out.
      setMenuOpen(false);
      navigate('/');
    }
    catch (reason) { setError(reason.message); }
  }

  const nav = primaryLinks.map((item) => <Link key={item.key} to={item.to}
    className={`sonic-nav-item ${currentNav === item.key ? 'is-current' : ''}`}
    aria-current={currentNav === item.key ? 'page' : undefined}>
    <Icon name={item.icon} size={17} />
    <span><strong>{item.label}</strong><small>{item.subtitle}</small></span>
  </Link>);

  return <div className={`site-app ${track ? 'has-player sonic-has-player' : ''}`}>
    <a href="#main" className="skip-link">رفتن به محتوای اصلی</a>
    <header className="sonic-site-header" dir="rtl">
      <div className="shell sonic-header-shell">
        <Link to="/" className="sonic-logo" aria-label="آواخانه، بازگشت به صفحه اصلی">
          <span className="sonic-logo-sign" aria-hidden="true"><i /><i /><i /><i /><i /></span>
          <span className="sonic-logo-type"><strong>آواخانه</strong><small>AVAKHANEH · SOUND SPACE</small></span>
        </Link>
        <span className="sonic-header-separator" aria-hidden="true" />
        <nav className="sonic-nav" aria-label="صفحات اصلی">{nav}</nav>
        <div className="sonic-account-actions">
          {track && <span className="sonic-header-listening" title={isPlaying ? 'در حال پخش' : 'اثر انتخاب‌شده'}><span className={`sonic-header-beat ${isPlaying ? 'is-playing' : ''}`} /><span>ON AIR</span></span>}
          {!loading && user ? <>
            <Link to="/studio/" className={`sonic-header-cta ${location.pathname.startsWith('/studio/') ? 'is-current' : ''}`}><Icon name="grid" size={17} /><span>استودیو</span></Link>
            <Link to="/playlists/" className="sonic-header-utility" aria-label="پلی‌لیست‌های من" title="پلی‌لیست‌ها"><Icon name="list" size={19} /></Link>
            <Link to="/profile/" className="sonic-user-chip" title={`حساب ${user.username}`} aria-label={`پروفایل ${user.username}`}><span className="sonic-user-avatar">{user.username.slice(0, 1).toUpperCase()}</span><span className="sonic-user-name">{user.username}</span></Link>
            <button type="button" className="sonic-header-utility sonic-logout" aria-label="خروج از حساب" title="خروج" onClick={handleLogout}><Icon name="logout" size={18} /></button>
          </> : !loading && <>
            <Link className="sonic-header-login" to="/login/">ورود</Link>
            <Link className="sonic-header-cta" to="/register/"><Icon name="plus" size={16} /><span>ساخت حساب</span></Link>
          </>}
          <button ref={menuButtonRef} type="button" className="sonic-menu-trigger" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-controls="sonic-site-menu" aria-label={menuOpen ? 'بستن منو' : 'باز کردن منو'}><Icon name={menuOpen ? 'close' : 'menu'} size={22} /></button>
        </div>
      </div>
      <nav className={`sonic-mobile-menu ${menuOpen ? 'is-open' : ''}`} id="sonic-site-menu" aria-label="منوی موبایل" aria-hidden={!menuOpen}>
        <div className="shell sonic-mobile-menu-inner">
          <span className="sonic-overline">DISCOVER · CREATE · LISTEN</span>
          {nav}
          {user ? <>
            <Link to="/studio/"><Icon name="grid" size={18} /> استودیوی من</Link>
            <Link to="/studio/series/"><Icon name="mic" size={18} /> مجموعه‌های پادکست</Link>
            <Link to="/likes/"><Icon name="heart" size={18} /> پسندیده‌ها</Link>
            <Link to="/playlists/"><Icon name="list" size={18} /> پلی‌لیست‌ها</Link>
            <Link to="/profile/"><Icon name="user" size={18} /> حساب من</Link>
            {user.is_staff && <a href={admin}><Icon name="layers" size={18} /> پنل مدیریت</a>}
            <button type="button" onClick={handleLogout}><Icon name="logout" size={18} /> خروج از حساب</button>
          </> : <><Link to="/login/">ورود</Link><Link to="/register/">عضویت</Link></>}
        </div>
      </nav>
      {error && <p className="shell nav-error" role="alert">{error}</p>}
    </header>
    <main id="main"><Outlet /></main>
    <footer className="site-footer shell"><span>آواخانه — فضایی برای صداهای تو</span><span>پروژه دانشگاهی • ۱۴۰۵</span></footer>
    <PlayerBar />
  </div>;
}

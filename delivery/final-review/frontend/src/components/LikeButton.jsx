import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../auth/AuthContext.jsx';
import { useLikes } from '../interactions/LikesContext.jsx';

export default function LikeButton({ id }) {
  const { user } = useAuth();
  const { likedIds, loading, toggle } = useLikes();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!user) return <Link className="like-control" to="/login/" title="برای پسندیدن وارد شوید">♡ پسندیدن</Link>;
  const liked = likedIds.includes(id);
  async function onClick() {
    setBusy(true); setError('');
    try { await toggle(id); } catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }
  return (
    <span className="like-wrap">
      <button type="button" className={`like-control ${liked ? 'is-liked' : ''}`} aria-pressed={liked}
        disabled={busy || loading} onClick={onClick}>{liked ? '♥ پسندیده‌شده' : '♡ پسندیدن'}</button>
      {error && <span className="inline-error" role="alert">{error}</span>}
    </span>
  );
}

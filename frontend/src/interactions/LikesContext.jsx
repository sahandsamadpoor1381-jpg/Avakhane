import { createContext, useContext, useEffect, useState } from 'react';
import { getMyLikes, likeTrack, unlikeTrack } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';

const LikesContext = createContext(null);

export function LikesProvider({ children }) {
  const { user } = useAuth();
  const [likedIds, setLikedIds] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLikedIds([]);
    setError('');
    if (!user) { setLoading(false); return; }
    setLoading(true);
    getMyLikes().then((result) => {
      if (active) setLikedIds(result.tracks.map((track) => track.id));
    }).catch((reason) => { if (active) setError(reason.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user?.id]);

  async function toggle(id) {
    if (!user) throw new Error('برای پسندیدن وارد حساب شوید.');
    const liked = likedIds.includes(id);
    if (liked) await unlikeTrack(id);
    else await likeTrack(id);
    setLikedIds((old) => liked ? old.filter((entry) => entry !== id) : [...old.filter((entry) => entry !== id), id]);
  }

  return <LikesContext.Provider value={{ likedIds, loading, error, toggle }}>{children}</LikesContext.Provider>;
}

export function useLikes() {
  const value = useContext(LikesContext);
  if (!value) throw new Error('useLikes requires LikesProvider');
  return value;
}

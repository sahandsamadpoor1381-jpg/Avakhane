import { Link } from 'react-router';
import { usePlayer } from '../player/PlayerContext.jsx';
import LikeButton from './LikeButton.jsx';
import Icon from './Icon.jsx';

export default function TrackCard({ track, queueTracks }) {
  const { playTrack, track: activeTrack, isPlaying } = usePlayer();
  const active = activeTrack?.id === track.id && isPlaying;
  return (
    <article className="track-card">
      <div className="track-image">
        <Link to={`/audio/${track.id}/`} className="track-cover-link" aria-label={`جزئیات ${track.title}`}>
          {track.cover_url ? <img src={track.cover_url} alt={`کاور ${track.title}`} loading="lazy" /> : <div className="no-cover"><span>AVA</span></div>}
        </Link>
        <button className="play-symbol" type="button" onClick={() => playTrack(track, queueTracks)} aria-label={`${active ? 'توقف' : 'پخش'} ${track.title}`}>
          <Icon name={active ? 'pause' : 'play'} size={20} />
        </button>
      </div>
      <div className="track-text">
        <span className="track-kind">{track.kind_label}</span>
        <h3><Link to={`/audio/${track.id}/`}>{track.title}</Link></h3>
        <p>توسط <Link to={`/creators/${encodeURIComponent(track.owner_username)}/`}>{track.owner_username}</Link></p>
        <LikeButton id={track.id} />
      </div>
    </article>
  );
}

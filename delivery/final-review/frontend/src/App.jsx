import { Route, Routes } from 'react-router';
import SiteLayout from './components/SiteLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import TrackPage from './pages/TrackPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import StudioPage from './pages/StudioPage.jsx';
import TrackEditorPage from './pages/TrackEditorPage.jsx';
import RequireAuth from './auth/RequireAuth.jsx';
import LikesPage from './pages/LikesPage.jsx';
import PlaylistsPage from './pages/PlaylistsPage.jsx';
import PodcastsPage from './pages/PodcastsPage.jsx';
import PodcastPage from './pages/PodcastPage.jsx';
import CreatorPage from './pages/CreatorPage.jsx';
import SeriesStudioPage from './pages/SeriesStudioPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/audio/:id/" element={<TrackPage />} />
        <Route path="/podcasts/" element={<PodcastsPage />} />
        <Route path="/podcasts/:id/" element={<PodcastPage />} />
        <Route path="/creators/:username/" element={<CreatorPage />} />
        <Route path="/login/" element={<AuthPage mode="login" />} />
        <Route path="/register/" element={<AuthPage mode="register" />} />
        <Route path="/likes/" element={<RequireAuth><LikesPage /></RequireAuth>} />
        <Route path="/playlists/" element={<RequireAuth><PlaylistsPage /></RequireAuth>} />
        <Route path="/profile/" element={<RequireAuth><ProfilePage /></RequireAuth>} />
        <Route path="/studio/" element={<RequireAuth><StudioPage /></RequireAuth>} />
        <Route path="/studio/new/" element={<RequireAuth><TrackEditorPage /></RequireAuth>} />
        <Route path="/studio/series/" element={<RequireAuth><SeriesStudioPage /></RequireAuth>} />
        <Route path="/studio/:id/edit/" element={<RequireAuth><TrackEditorPage /></RequireAuth>} />
        <Route path="*" element={<div className="shell detail-page"><h1>صفحه پیدا نشد</h1><a href="/">بازگشت به صفحه اصلی</a></div>} />
      </Route>
    </Routes>
  );
}

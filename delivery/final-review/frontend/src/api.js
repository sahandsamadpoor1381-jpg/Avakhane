const API_ROOT = '/api';

function csrfCookie() {
  const entry = document.cookie.split('; ').find((cookie) => cookie.startsWith('csrftoken='));
  return entry ? decodeURIComponent(entry.slice('csrftoken='.length)) : '';
}

async function request(path, { method = 'GET', data, signal } = {}) {
  const headers = { Accept: 'application/json' };
  const unsafe = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  if (unsafe) {
    const token = csrfCookie();
    if (!token) throw new Error('نشست امنیتی آماده نیست. صفحه را تازه‌سازی کنید.');
    headers['X-CSRFToken'] = token;
  }
  let body;
  if (data instanceof FormData) {
    body = data; // Browser sets multipart boundary itself.
  } else if (data !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(data);
  }
  let response;
  try {
    response = await fetch(`${API_ROOT}${path}`, {
      method, headers, credentials: 'same-origin', body, signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('اتصال به سرور برقرار نشد. وضعیت Django را بررسی کنید.');
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const fields = payload.errors ?? payload;
    const firstFieldError = Object.entries(fields).find(([key, value]) => key !== 'detail' && Array.isArray(value) && value.length);
    const error = new Error(payload.detail || firstFieldError?.[1]?.[0] || 'درخواست انجام نشد.');
    error.status = response.status;
    error.fields = firstFieldError ? fields : null;
    throw error;
  }
  return payload;
}

export const getJson = (path, signal) => request(path, { signal });
export const initializeCsrf = () => getJson('/auth/csrf/');
export const currentUser = () => getJson('/auth/me/');
export const register = (data) => request('/auth/register/', { method: 'POST', data });
export const signIn = (data) => request('/auth/login/', { method: 'POST', data });
export const signOut = () => request('/auth/logout/', { method: 'POST' });
export const saveProfile = (data) => request('/auth/profile/', { method: 'PATCH', data });
export const myTracks = () => getJson('/my/tracks/');
export const myTrack = (id) => getJson(`/my/tracks/${encodeURIComponent(id)}/`);
export const createTrack = (data) => request('/my/tracks/', { method: 'POST', data });
export const updateTrack = (id, data) => request(`/my/tracks/${encodeURIComponent(id)}/`, { method: 'PATCH', data });
export const deleteTrack = (id) => request(`/my/tracks/${encodeURIComponent(id)}/`, { method: 'DELETE' });

export function getTracks({ query = '', category = '', kind = '', page = 1 } = {}, signal) {
  const params = new URLSearchParams();
  if (query) params.set('q', query.trim().slice(0, 100));
  if (category) params.set('category', category);
  if (kind) params.set('kind', kind);
  if (page > 1) params.set('page', String(page));
  const search = params.toString();
  return getJson(`/tracks/${search ? `?${search}` : ''}`, signal);
}

export const getCategories = (signal) => getJson('/categories/', signal);
export const getTrack = (id, signal) => getJson(`/tracks/${encodeURIComponent(id)}/`, signal);

// Stage 03: likes, personal playlists
export const getMyLikes = () => getJson('/my/likes/');
export const likeTrack = (id) => request(`/tracks/${encodeURIComponent(id)}/like/`, { method: 'PUT' });
export const unlikeTrack = (id) => request(`/tracks/${encodeURIComponent(id)}/like/`, { method: 'DELETE' });
export const getPlaylists = () => getJson('/my/playlists/');
export const getPlaylist = (id) => getJson(`/my/playlists/${encodeURIComponent(id)}/`);
export const createPlaylist = (data) => request('/my/playlists/', { method: 'POST', data });
export const renamePlaylist = (id, data) => request(`/my/playlists/${encodeURIComponent(id)}/`, { method: 'PATCH', data });
export const deletePlaylist = (id) => request(`/my/playlists/${encodeURIComponent(id)}/`, { method: 'DELETE' });
export const addToPlaylist = (id, trackId) => request(`/my/playlists/${encodeURIComponent(id)}/items/`, { method: 'POST', data: { track_id: trackId } });
export const removeFromPlaylist = (id, trackId) => request(`/my/playlists/${encodeURIComponent(id)}/items/${encodeURIComponent(trackId)}/`, { method: 'DELETE' });


// Stage 04: public creators and podcast series.
export const getCreator = (username, signal) => getJson(`/creators/${encodeURIComponent(username)}/`, signal);
export const getPodcastSeries = (signal) => getJson('/podcasts/', signal);
export const getPodcast = (id, signal) => getJson(`/podcasts/${encodeURIComponent(id)}/`, signal);
export const getMySeries = () => getJson('/my/series/');
export const createSeries = (data) => request('/my/series/', { method: 'POST', data });
export const updateSeries = (id, data) => request(`/my/series/${encodeURIComponent(id)}/`, { method: 'PATCH', data });
export const deleteSeries = (id) => request(`/my/series/${encodeURIComponent(id)}/`, { method: 'DELETE' });

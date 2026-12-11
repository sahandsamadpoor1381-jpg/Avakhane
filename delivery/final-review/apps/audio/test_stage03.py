"""Security and interaction regression tests for Stage 03."""
import base64
import json
import tempfile
from pathlib import Path

from django.conf import settings
from django.contrib.auth import get_user_model
from django.test import Client, TestCase, override_settings
from django.core.cache import cache

from .models import AudioTrack, Category, Playlist, PlaylistItem, TrackLike


PNG_1PX = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/GQAAAABJRU5ErkJggg=="
)


class Stage03Tests(TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.media_settings = override_settings(MEDIA_ROOT=self.tmp.name)
        self.media_settings.enable()
        self.addCleanup(self.media_settings.disable)
        self.client = Client(enforce_csrf_checks=True)
        User = get_user_model()
        self.author = User.objects.create_user(username="stage3_author", password="TestStrongPass!23")
        self.other = User.objects.create_user(username="stage3_other", password="TestStrongPass!23")
        self.cat = Category.objects.create(title="موسیقی", slug="stage3-music")
        file_path = Path(self.tmp.name) / "audio"
        file_path.mkdir(parents=True)
        (file_path / "sample.mp3").write_bytes(b"0123456789abcdefghijkl")
        (file_path / "secret.mp3").write_bytes(b"not-public")
        covers = Path(self.tmp.name) / "covers"
        covers.mkdir()
        (covers / "art.png").write_bytes(PNG_1PX)
        self.published = AudioTrack.objects.create(
            title="Public", owner=self.author, category=self.cat,
            audio_file="audio/sample.mp3", cover="covers/art.png", status="published",
        )
        self.draft = AudioTrack.objects.create(
            title="Private", owner=self.author, category=self.cat,
            audio_file="audio/secret.mp3", cover="covers/art.png", status="draft",
        )

    def csrf(self):
        self.client.get("/api/auth/csrf/")
        return {"HTTP_X_CSRFTOKEN": self.client.cookies["csrftoken"].value}

    def test_media_url_is_not_public(self):
        self.assertEqual(self.client.get("/media/audio/secret.mp3").status_code, 404)
        self.assertEqual(self.client.get("/media/covers/art.png").status_code, 404)

    def test_private_audio_and_cover_owner_only(self):
        for name in ("stream", "cover"):
            url = f"/api/tracks/{self.draft.pk}/{name}/"
            self.assertEqual(self.client.get(url).status_code, 404)
            self.client.force_login(self.other)
            self.assertEqual(self.client.get(url).status_code, 404)
            self.client.force_login(self.author)
            self.assertEqual(self.client.get(url).status_code, 200)
            self.client.logout()
        self.assertEqual(self.client.get(f"/api/tracks/{self.published.pk}/stream/").status_code, 200)
        self.assertEqual(self.client.get(f"/api/tracks/{self.published.pk}/cover/").status_code, 200)
        self.assertEqual(self.client.get(f"/api/tracks/{self.draft.pk}/").status_code, 404)

    def test_byte_ranges_allow_seeking_and_handle_errors(self):
        url = f"/api/tracks/{self.published.pk}/stream/"
        response = self.client.get(url, HTTP_RANGE="bytes=5-9")
        self.assertEqual(response.status_code, 206)
        self.assertEqual(response["Content-Range"], "bytes 5-9/22")
        self.assertEqual(b"".join(response.streaming_content), b"56789")
        suffix = self.client.get(url, HTTP_RANGE="bytes=-4")
        self.assertEqual(b"".join(suffix.streaming_content), b"ijkl")
        invalid = self.client.get(url, HTTP_RANGE="bytes=300-400")
        self.assertEqual(invalid.status_code, 416)
        self.assertEqual(invalid["Content-Range"], "bytes */22")
        multi = self.client.get(url, HTTP_RANGE="bytes=0-2,4-6")
        self.assertEqual(multi.status_code, 416)
        no_range = self.client.get(url)
        self.assertEqual(no_range["Accept-Ranges"], "bytes")
        self.assertEqual(b"".join(no_range.streaming_content), b"0123456789abcdefghijkl")

    def test_serializers_use_protected_links(self):
        published = self.client.get(f"/api/tracks/{self.published.pk}/").json()
        self.assertEqual(published["audio_url"], f"/api/tracks/{self.published.pk}/stream/")
        self.assertEqual(published["cover_url"], f"/api/tracks/{self.published.pk}/cover/")
        self.client.force_login(self.author)
        drafts = self.client.get("/api/my/tracks/").json()
        draft = next(x for x in drafts if x["id"] == self.draft.pk)
        self.assertEqual(draft["audio_url"], f"/api/tracks/{self.draft.pk}/stream/")
        self.assertNotIn("/media/", str(draft))

    def test_like_requires_session_and_csrf(self):
        url = f"/api/tracks/{self.published.pk}/like/"
        self.assertEqual(self.client.put(url, content_type="application/json", **self.csrf()).status_code, 403)
        self.client.force_login(self.author)
        self.assertEqual(self.client.put(url, content_type="application/json").status_code, 403)
        self.assertEqual(self.client.put(url, content_type="application/json", **self.csrf()).status_code, 200)
        self.assertEqual(self.client.put(url, content_type="application/json", **self.csrf()).status_code, 200)
        self.assertEqual(TrackLike.objects.count(), 1)
        self.assertEqual(self.client.get("/api/my/likes/").json()["tracks"][0]["id"], self.published.pk)
        self.assertEqual(self.client.put(f"/api/tracks/{self.draft.pk}/like/", content_type="application/json", **self.csrf()).status_code, 404)
        self.assertEqual(self.client.delete(url, **self.csrf()).status_code, 200)
        self.assertEqual(TrackLike.objects.count(), 0)

    def test_playlist_ownership_and_duplicate_prevention(self):
        self.client.force_login(self.author)
        token = self.csrf()
        new = self.client.post("/api/my/playlists/", json.dumps({"title": "پلی‌لیست جدید"}), content_type="application/json", **token)
        self.assertEqual(new.status_code, 201, new.content)
        playlist_id = new.json()["id"]
        add_url = f"/api/my/playlists/{playlist_id}/items/"
        data = json.dumps({"track_id": self.published.pk})
        self.assertEqual(self.client.post(add_url, data, content_type="application/json", **token).status_code, 200)
        self.assertEqual(self.client.post(add_url, data, content_type="application/json", **token).status_code, 200)
        self.assertEqual(PlaylistItem.objects.count(), 1)
        self.assertEqual(self.client.post(add_url, json.dumps({"track_id": self.draft.pk}), content_type="application/json", **token).status_code, 404)
        self.client.force_login(self.other)
        token = self.csrf()
        self.assertEqual(self.client.get(f"/api/my/playlists/{playlist_id}/").status_code, 404)
        self.assertEqual(self.client.post(add_url, data, content_type="application/json", **token).status_code, 404)
        self.assertEqual(self.client.delete(f"/api/my/playlists/{playlist_id}/items/{self.published.pk}/", **token).status_code, 404)
        self.assertEqual(self.client.patch(f"/api/my/playlists/{playlist_id}/", json.dumps({"title": "Hijacked"}), content_type="application/json", **token).status_code, 404)
        self.assertEqual(self.client.delete(f"/api/my/playlists/{playlist_id}/", **token).status_code, 404)
        self.client.force_login(self.author)
        token = self.csrf()
        self.assertEqual(self.client.get(f"/api/my/playlists/{playlist_id}/").json()["tracks"][0]["id"], self.published.pk)
        self.assertEqual(self.client.delete(f"/api/my/playlists/{playlist_id}/items/{self.published.pk}/", **token).status_code, 204)
        self.assertEqual(self.client.delete(f"/api/my/playlists/{playlist_id}/", **token).status_code, 204)
        self.assertFalse(Playlist.objects.filter(pk=playlist_id).exists())

    def test_unpublished_tracks_not_leaked_through_playlist_or_likes(self):
        TrackLike.objects.create(user=self.author, track=self.published)
        playlist = Playlist.objects.create(owner=self.author, title="My list")
        PlaylistItem.objects.create(playlist=playlist, track=self.published)
        self.published.status = "draft"
        self.published.save(update_fields=["status"])
        self.client.force_login(self.author)
        self.assertEqual(self.client.get("/api/my/likes/").json()["tracks"], [])
        self.assertEqual(self.client.get(f"/api/my/playlists/{playlist.pk}/").json()["tracks"], [])


class LoginThrottleTests(TestCase):
    def setUp(self):
        cache.clear()
        get_user_model().objects.create_user(username="login_throttle", password="StrongPass!2026")
        self.client = Client(enforce_csrf_checks=True)
        self.client.get("/api/auth/csrf/")
        self.token = {"HTTP_X_CSRFTOKEN": self.client.cookies["csrftoken"].value}

    def test_repeated_invalid_passwords_are_throttled(self):
        url = "/api/auth/login/"
        bad = json.dumps({"username": "login_throttle", "password": "wrong"})
        for _ in range(5):
            self.assertEqual(self.client.post(url, bad, content_type="application/json", **self.token).status_code, 400)
        self.assertEqual(self.client.post(url, bad, content_type="application/json", **self.token).status_code, 429)

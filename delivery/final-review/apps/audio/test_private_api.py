import json
import tempfile
from pathlib import Path

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client, TestCase, override_settings

from .models import AudioTrack, Category


class PublishingApiTests(TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.media = override_settings(MEDIA_ROOT=self.temp.name)
        self.media.enable()
        self.addCleanup(self.media.disable)
        self.client = Client(enforce_csrf_checks=True)
        self.owner = get_user_model().objects.create_user(username="owner", password="SecurePass123!")
        self.other = get_user_model().objects.create_user(username="other", password="SecurePass123!")
        self.category = Category.objects.create(title="موسیقی", slug="music")
        self.track = AudioTrack.objects.create(
            title="My Draft", owner=self.owner, category=self.category,
            audio_file="audio/draft.mp3", status=AudioTrack.Status.DRAFT,
        )

    def token(self):
        self.client.get("/api/auth/csrf/")
        return {"HTTP_X_CSRFTOKEN": self.client.cookies["csrftoken"].value}

    def demo_mp3(self):
        content = (Path(settings.BASE_DIR) / "demo_assets" / "morning.mp3").read_bytes()
        return SimpleUploadedFile("upload.mp3", content, content_type="audio/mpeg")

    def test_login_is_required(self):
        self.assertEqual(self.client.get("/api/my/tracks/").status_code, 403)
        self.assertEqual(self.client.post("/api/my/tracks/", {"title": "X"}, **self.token()).status_code, 403)

    def test_owner_only_sees_own_tracks(self):
        self.client.force_login(self.other)
        self.assertEqual(self.client.get("/api/my/tracks/").json(), [])
        self.assertEqual(self.client.get(f"/api/my/tracks/{self.track.pk}/").status_code, 404)
        self.assertEqual(self.client.patch(f"/api/my/tracks/{self.track.pk}/", data=json.dumps({"title": "Hack"}), content_type="application/json", **self.token()).status_code, 404)
        self.assertEqual(self.client.delete(f"/api/my/tracks/{self.track.pk}/", **self.token()).status_code, 404)
        self.track.refresh_from_db()
        self.assertEqual(self.track.title, "My Draft")

    def test_valid_mp3_upload_and_public_listing(self):
        self.client.force_login(self.owner)
        response = self.client.post("/api/my/tracks/", {
            "title": "اثر جدید", "kind": "music", "status": "published",
            "category": str(self.category.pk), "audio_file": self.demo_mp3(),
        }, **self.token())
        self.assertEqual(response.status_code, 201, response.content)
        self.assertEqual(response.json()["owner_username"], "owner")
        self.assertTrue(AudioTrack.objects.get(title="اثر جدید").audio_file.storage.exists(AudioTrack.objects.get(title="اثر جدید").audio_file.name))
        titles = [record["title"] for record in self.client.get("/api/tracks/").json()["results"]]
        self.assertIn("اثر جدید", titles)
        self.assertNotIn("My Draft", titles)

    def test_invalid_file_and_missing_file(self):
        self.client.force_login(self.owner)
        token = self.token()
        no_file = self.client.post("/api/my/tracks/", {"title": "Missing", "category": self.category.pk}, **token)
        self.assertEqual(no_file.status_code, 400)
        fake = SimpleUploadedFile("fake.mp3", b"not actual audio", content_type="audio/mpeg")
        invalid = self.client.post("/api/my/tracks/", {"title": "Fake", "category": self.category.pk, "audio_file": fake}, **token)
        self.assertEqual(invalid.status_code, 400)

    def test_edit_publish_and_delete_own_track(self):
        self.client.force_login(self.owner)
        token = self.token()
        edit = self.client.patch(f"/api/my/tracks/{self.track.pk}/", data=json.dumps({"title": "Edited", "status": "published"}), content_type="application/json", **token)
        self.assertEqual(edit.status_code, 200, edit.content)
        self.assertEqual(edit.json()["title"], "Edited")
        self.assertEqual(self.client.get(f"/api/tracks/{self.track.pk}/").status_code, 200)
        delete = self.client.delete(f"/api/my/tracks/{self.track.pk}/", **token)
        self.assertEqual(delete.status_code, 204)
        self.assertFalse(AudioTrack.objects.filter(pk=self.track.pk).exists())

    def test_mutation_requires_csrf(self):
        self.client.force_login(self.owner)
        self.assertEqual(self.client.patch(f"/api/my/tracks/{self.track.pk}/", data=json.dumps({"title": "No token"}), content_type="application/json").status_code, 403)

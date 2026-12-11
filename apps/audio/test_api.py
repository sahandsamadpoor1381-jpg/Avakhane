from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from .models import AudioTrack, Category


class PublicApiTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        user = get_user_model().objects.create_user(
            username="api_creator", password="TestPassword!234",
        )
        category = Category.objects.create(title="موسیقی", slug="music")
        cls.published = AudioTrack.objects.create(
            title="Public Demo", owner=user, category=category,
            audio_file="audio/demo.mp3", status=AudioTrack.Status.PUBLISHED,
        )
        cls.draft = AudioTrack.objects.create(
            title="Private Draft", owner=user, category=category,
            audio_file="audio/secret.mp3", status=AudioTrack.Status.DRAFT,
        )

    def test_api_lists_only_published_tracks(self):
        response = self.client.get("/api/tracks/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["count"], 1)
        self.assertEqual(response.json()["results"][0]["title"], "Public Demo")

    def test_api_does_not_expose_draft(self):
        response = self.client.get(f"/api/tracks/{self.draft.id}/")
        self.assertEqual(response.status_code, 404)

    def test_api_filters_by_keyword(self):
        response = self.client.get("/api/tracks/", {"q": "missing"})
        self.assertEqual(response.json()["count"], 0)

    def test_api_filters_by_category(self):
        response = self.client.get("/api/tracks/", {"category": "unknown"})
        self.assertEqual(response.json()["count"], 0)

    def test_api_detail_provides_audio_path(self):
        response = self.client.get(f"/api/tracks/{self.published.id}/")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["owner_username"], "api_creator")
        self.assertEqual(data["audio_url"], f"/api/tracks/{self.published.id}/stream/")
        self.assertNotIn("password", str(data))

    def test_categories_endpoint(self):
        response = self.client.get("/api/categories/")
        self.assertEqual(response.status_code, 200)
        slugs = {category["slug"] for category in response.json()}
        self.assertIn("music", slugs)

from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from django.urls import reverse
from .models import AudioTrack, Category
from .validators import validate_mp3_upload


class CatalogTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.user = get_user_model().objects.create_user(username="demo_author", password="VeryLongExamplePass!123")
        cls.category = Category.objects.create(title="موسیقی", slug="music")
        cls.published = AudioTrack.objects.create(
            title="Sound Test", owner=cls.user, category=cls.category,
            audio_file="audio/test.mp3", status=AudioTrack.Status.PUBLISHED,
        )
        cls.draft = AudioTrack.objects.create(
            title="Hidden Track", owner=cls.user, category=cls.category,
            audio_file="audio/draft.mp3", status=AudioTrack.Status.DRAFT,
        )

    def test_home_shows_published_not_draft(self):
        response = self.client.get(reverse("core:home"))
        self.assertContains(response, "Sound Test")
        self.assertNotContains(response, "Hidden Track")

    def test_search_filters_results(self):
        response = self.client.get(reverse("core:home"), {"q": "unrelated"})
        self.assertNotContains(response, "Sound Test")

    def test_detail_rejects_draft(self):
        response = self.client.get(reverse("audio:detail", args=[self.draft.pk]))
        self.assertEqual(response.status_code, 404)

    def test_detail_allows_published(self):
        response = self.client.get(reverse("audio:detail", args=[self.published.pk]))
        self.assertContains(response, "Sound Test")

    def test_invalid_mp3_is_rejected(self):
        upload = SimpleUploadedFile("fake.mp3", b"not an mp3 file", content_type="audio/mpeg")
        with self.assertRaises(ValidationError):
            validate_mp3_upload(upload)

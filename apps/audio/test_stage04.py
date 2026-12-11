import json

from django.contrib.auth import get_user_model
from django.test import Client, TestCase

from .models import AudioTrack, Category, PodcastSeries


class PodcastSeriesAPITests(TestCase):
    def setUp(self):
        User = get_user_model()
        self.author = User.objects.create_user(username="podcast_author", password="StrongPass!2026")
        self.other = User.objects.create_user(username="podcast_other", password="StrongPass!2026")
        self.category = Category.objects.create(title="داستان آزمایشی", slug="podcast-stage4")
        self.series = PodcastSeries.objects.create(owner=self.author, title="داستان‌های کوتاه", description="تست")
        self.published = AudioTrack.objects.create(
            owner=self.author, title="قسمت اول", category=self.category,
            kind=AudioTrack.Kind.PODCAST, status=AudioTrack.Status.PUBLISHED,
            series=self.series, audio_file="audio/stage4-public.mp3",
        )
        self.draft = AudioTrack.objects.create(
            owner=self.author, title="قسمت منتشرنشده", category=self.category,
            kind=AudioTrack.Kind.PODCAST, status=AudioTrack.Status.DRAFT,
            series=self.series, audio_file="audio/stage4-private.mp3",
        )
        self.client = Client(enforce_csrf_checks=True)

    def csrf(self):
        self.client.get("/api/auth/csrf/")
        return {"HTTP_X_CSRFTOKEN": self.client.cookies["csrftoken"].value}

    def payload(self, method, url, data):
        return getattr(self.client, method)(url, json.dumps(data), content_type="application/json", **self.csrf())

    def test_public_endpoints_only_show_published_episodes(self):
        listing = self.client.get("/api/podcasts/")
        self.assertEqual(listing.status_code, 200)
        self.assertEqual(listing.json()["series"][0]["episode_count"], 1)
        detail = self.client.get(f"/api/podcasts/{self.series.pk}/")
        self.assertEqual(detail.status_code, 200)
        self.assertEqual([item["id"] for item in detail.json()["episodes"]], [self.published.pk])
        creator = self.client.get(f"/api/creators/{self.author.username}/").json()
        self.assertEqual([item["id"] for item in creator["tracks"]], [self.published.pk])
        self.assertNotIn("email", creator)
        self.assertEqual(self.client.get("/api/creators/no-such-creator/").status_code, 404)

    def test_draft_only_series_is_not_exposed(self):
        private = PodcastSeries.objects.create(owner=self.author, title="مجموعه خصوصی")
        AudioTrack.objects.create(owner=self.author, title="پیش‌نویس", category=self.category,
                                  kind="podcast", status="draft", series=private,
                                  audio_file="audio/draft2.mp3")
        self.assertEqual(self.client.get(f"/api/podcasts/{private.pk}/").status_code, 404)
        ids = [item["id"] for item in self.client.get("/api/podcasts/").json()["series"]]
        self.assertNotIn(private.pk, ids)

    def test_series_crud_needs_authentication_and_csrf(self):
        url = "/api/my/series/"
        self.assertEqual(self.client.get(url).status_code, 403)
        self.assertEqual(self.payload("post", url, {"title": "ناشناس"}).status_code, 403)
        self.client.force_login(self.author)
        self.assertEqual(self.client.post(url, json.dumps({"title": "X"}), content_type="application/json").status_code, 403)
        self.assertEqual(self.payload("post", url, {"title": "   "}).status_code, 400)
        created = self.payload("post", url, {"title": "  مجموعه نو  ", "description": "شرح"})
        self.assertEqual(created.status_code, 201, created.content)
        new_id = created.json()["id"]
        self.assertEqual(created.json()["title"], "مجموعه نو")
        self.assertEqual(self.payload("patch", f"/api/my/series/{new_id}/", {"title": "ویرایش شد"}).status_code, 200)
        self.assertEqual(self.client.get(f"/api/my/series/{new_id}/").json()["title"], "ویرایش شد")

    def test_other_user_cannot_see_change_or_delete_series(self):
        self.client.force_login(self.other)
        url = f"/api/my/series/{self.series.pk}/"
        self.assertEqual(self.client.get(url).status_code, 404)
        self.assertEqual(self.payload("patch", url, {"title": "سرقت"}).status_code, 404)
        self.assertEqual(self.client.delete(url, **self.csrf()).status_code, 404)
        self.assertFalse(self.client.get("/api/my/series/").json()["series"])

    def test_track_can_only_join_own_podcast_series(self):
        self.client.force_login(self.author)
        url = f"/api/my/tracks/{self.published.pk}/"
        valid = self.payload("patch", url, {"series": self.series.pk})
        self.assertEqual(valid.status_code, 200, valid.content)
        wrong_kind = self.payload("patch", url, {"kind": "music"})
        self.assertEqual(wrong_kind.status_code, 400)
        other_series = PodcastSeries.objects.create(owner=self.other, title="مجموعه دیگر")
        wrong_owner = self.payload("patch", url, {"series": other_series.pk})
        self.assertEqual(wrong_owner.status_code, 400)
        self.assertEqual(self.payload("patch", url, {"series": None, "kind": "music"}).status_code, 200)
        self.published.refresh_from_db()
        self.assertIsNone(self.published.series_id)

    def test_deleting_series_keeps_its_episodes(self):
        self.client.force_login(self.author)
        response = self.client.delete(f"/api/my/series/{self.series.pk}/", **self.csrf())
        self.assertEqual(response.status_code, 204)
        self.published.refresh_from_db()
        self.assertIsNone(self.published.series_id)
        self.assertEqual(self.client.get(f"/api/tracks/{self.published.pk}/").status_code, 200)

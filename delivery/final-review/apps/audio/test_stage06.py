from django.contrib.auth import get_user_model
from django.test import TestCase

from .models import AudioTrack, Category, PodcastSeries


class StandalonePodcastDiscoveryTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(username="standalone_host", password="StrongPass!2026")
        self.category = Category.objects.create(title="موضوع تستی پادکست", slug="audio-topic-test")
        self.series = PodcastSeries.objects.create(owner=self.user, title="مجموعه تستی")
        self.standalone = AudioTrack.objects.create(
            owner=self.user, title="قسمت مستقل", kind="podcast", category=self.category,
            status="published", audio_file="audio/podcast-standalone.mp3",
        )
        self.series_episode = AudioTrack.objects.create(
            owner=self.user, title="قسمت در مجموعه", kind="podcast", category=self.category,
            series=self.series, status="published", audio_file="audio/podcast-series.mp3",
        )
        self.draft = AudioTrack.objects.create(
            owner=self.user, title="پادکست پیش‌نویس", kind="podcast", category=self.category,
            status="draft", audio_file="audio/podcast-private.mp3",
        )
        self.music = AudioTrack.objects.create(
            owner=self.user, title="موسیقی", kind="music", category=self.category,
            status="published", audio_file="audio/music.mp3",
        )

    def test_podcast_listing_includes_standalone_but_not_draft_or_series_episodes(self):
        response = self.client.get('/api/podcasts/')
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual([track['id'] for track in data['standalone_tracks']], [self.standalone.pk])
        self.assertEqual([item['id'] for item in data['series']], [self.series.pk])

    def test_public_catalog_can_filter_by_kind(self):
        response = self.client.get('/api/tracks/?kind=podcast')
        self.assertEqual(response.status_code, 200)
        ids = {row['id'] for row in response.json()['results']}
        self.assertEqual(ids, {self.standalone.pk, self.series_episode.pk})

    def test_podcast_category_seeded(self):
        self.assertTrue(Category.objects.filter(slug='podcast', title='پادکست').exists())

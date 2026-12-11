"""Regression tests for the optional Stage 10 offline showcase command."""
from io import StringIO
from pathlib import Path
from tempfile import TemporaryDirectory

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase, override_settings

from apps.audio.models import AudioTrack, Playlist, PlaylistItem, PodcastSeries, TrackLike


class ShowcaseCommandTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(username="showcase_owner", password="TestPassword!2026")
        self.media_dir = TemporaryDirectory()
        self.addCleanup(self.media_dir.cleanup)
        self.settings_override = override_settings(MEDIA_ROOT=Path(self.media_dir.name))
        self.settings_override.enable()
        self.addCleanup(self.settings_override.disable)

    def invoke(self, *args):
        output = StringIO()
        call_command("prepare_showcase", "--username", self.user.username, *args, stdout=output)
        return output.getvalue()

    def test_dry_run_does_not_write_anything(self):
        self.assertIn("DRY RUN", self.invoke())
        self.assertEqual(AudioTrack.objects.count(), 0)
        self.assertEqual(PodcastSeries.objects.count(), 0)
        self.assertEqual(Playlist.objects.count(), 0)
        self.assertEqual(list(Path(self.media_dir.name).rglob("*")), [])

    def test_apply_creates_published_draft_and_series(self):
        self.invoke("--apply")
        self.assertEqual(AudioTrack.objects.count(), 3)
        self.assertEqual(AudioTrack.objects.filter(status=AudioTrack.Status.PUBLISHED).count(), 2)
        self.assertEqual(AudioTrack.objects.filter(status=AudioTrack.Status.DRAFT).count(), 1)
        self.assertEqual(PodcastSeries.objects.count(), 1)
        series = PodcastSeries.objects.get()
        self.assertEqual(series.episodes.filter(status=AudioTrack.Status.PUBLISHED).count(), 2)
        self.assertEqual(Playlist.objects.count(), 2)
        self.assertGreaterEqual(PlaylistItem.objects.count(), 2)
        self.assertEqual(TrackLike.objects.count(), 1)
        for track in AudioTrack.objects.all():
            self.assertTrue(track.audio_file.storage.exists(track.audio_file.name))
            self.assertTrue(track.cover.storage.exists(track.cover.name))

    def test_repeated_apply_is_idempotent(self):
        self.invoke("--apply")
        before = (AudioTrack.objects.count(), PodcastSeries.objects.count(),
                  Playlist.objects.count(), PlaylistItem.objects.count(), TrackLike.objects.count())
        self.invoke("--apply")
        after = (AudioTrack.objects.count(), PodcastSeries.objects.count(),
                 Playlist.objects.count(), PlaylistItem.objects.count(), TrackLike.objects.count())
        self.assertEqual(before, after)

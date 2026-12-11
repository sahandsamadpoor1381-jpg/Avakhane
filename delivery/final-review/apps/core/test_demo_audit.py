"""Regression tests for the read-only university demo preflight."""
from io import StringIO
import tempfile
from pathlib import Path

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import TestCase, override_settings

from apps.audio.models import AudioTrack, Category


class DemoAuditTests(TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.media = override_settings(MEDIA_ROOT=self.temp.name)
        self.media.enable()
        self.addCleanup(self.media.disable)
        owner = get_user_model().objects.create_user(username="audit_student", password="SafePass!2026")
        category = Category.objects.create(title="audit", slug="audit-test")
        self.track = AudioTrack.objects.create(
            title="Demo audit file", owner=owner, category=category,
            status="published", audio_file="audio/audit.mp3",
        )

    def test_missing_media_is_reported_and_strict_mode_fails(self):
        output = StringIO()
        call_command("demo_audit", "--skip-build-check", stdout=output, stderr=StringIO())
        self.assertIn("missing: 1", output.getvalue())
        with self.assertRaises(CommandError):
            call_command("demo_audit", "--skip-build-check", "--strict", stdout=StringIO(), stderr=StringIO())

    def test_existing_media_passes_and_orphans_are_not_removed(self):
        audio_path = Path(self.temp.name) / "audio" / "audit.mp3"
        audio_path.parent.mkdir(parents=True)
        audio_path.write_bytes(b"test bytes")
        extra = Path(self.temp.name) / "unrelated.txt"
        extra.write_text("keep me", encoding="utf-8")
        output = StringIO()
        call_command("demo_audit", "--skip-build-check", "--strict", stdout=output, stderr=StringIO())
        self.assertIn("unreferenced: 1", output.getvalue())
        self.assertTrue(extra.exists())
        self.assertTrue(audio_path.exists())

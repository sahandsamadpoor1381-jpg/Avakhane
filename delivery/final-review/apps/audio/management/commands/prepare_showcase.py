"""Optional, idempotent showcase fixtures. Never modifies existing user content.

Usage:
  python manage.py prepare_showcase --username EXISTING_USER       # dry-run
  python manage.py prepare_showcase --username EXISTING_USER --apply

Source audio is limited to the two original synthetic files in demo_assets.
"""
from pathlib import Path

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.files import File
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.audio.models import AudioTrack, Category, Playlist, PlaylistItem, PodcastSeries, TrackLike

MARKER = "[AVAKHANE-SHOWCASE-V1]"
SERIES_TITLE = "آواخانه | روایت‌های آزمایشی"
TRACKS = (
    {
        "title": "آواخانه | قسمت ۱: شروع روایت",
        "description": "قسمت نمایشی اول با صوت تولیدشده برای پروژه دانشگاهی.",
        "audio": "story.mp3",
        "cover": "story.jpg",
        "status": AudioTrack.Status.PUBLISHED,
    },
    {
        "title": "آواخانه | قسمت ۲: ادامه روایت",
        "description": "قسمت نمایشی دوم با صوت تولیدشده برای پروژه دانشگاهی.",
        "audio": "morning.mp3",
        "cover": "morning.jpg",
        "status": AudioTrack.Status.PUBLISHED,
    },
    {
        "title": "آواخانه | پیش‌نویس تمرینی",
        "description": "اثر خصوصی برای نشان‌دادن تفاوت پیش‌نویس و انتشار.",
        "audio": "story.mp3",
        "cover": "story.jpg",
        "status": AudioTrack.Status.DRAFT,
    },
)
PLAYLIST_TITLES = (
    "آواخانه | مجموعه شنیدنی نمونه",
    "آواخانه | پادکست‌های نمونه",
)


class Command(BaseCommand):
    help = "Preview or add non-destructive, original showcase demo data for an existing user."

    def add_arguments(self, parser):
        parser.add_argument("--username", required=True, help="Username of the EXISTING account that will own new demo data.")
        parser.add_argument("--apply", action="store_true", help="Actually create showcase content (default is preview only).")

    def handle(self, *args, **options):
        username = options["username"]
        owner = get_user_model().objects.filter(username=username).first()
        if owner is None:
            raise CommandError("User not found. Create the demo account first; this command never creates users.")

        source_dir = Path(settings.BASE_DIR) / "demo_assets"
        for item in TRACKS:
            for file_key in ("audio", "cover"):
                p = source_dir / item[file_key]
                if not p.is_file() or not p.stat().st_size:
                    raise CommandError(f"Missing or empty demo asset: {p}")

        # Refuse to overwrite or reinterpret any user content that happens to have a showcase title.
        for title in (item["title"] for item in TRACKS):
            matches = AudioTrack.objects.filter(owner=owner, title=title)
            if matches.exclude(description__startswith=MARKER).exists():
                raise CommandError(f"An unrelated track already has this title: {title}")
            if matches.count() > 1:
                raise CommandError(f"Duplicate showcase track title; inspect manually: {title}")
        existing_series = PodcastSeries.objects.filter(owner=owner, title=SERIES_TITLE)
        if existing_series.exclude(description__startswith=MARKER).exists() or existing_series.count() > 1:
            raise CommandError("A series with the showcase title already exists or is duplicated. No changes made.")
        for title in PLAYLIST_TITLES:
            if Playlist.objects.filter(owner=owner, title=title).count() > 1:
                raise CommandError(f"Duplicate playlist title; inspect manually: {title}")

        plan = (
            f"Showcase owner: {username}\n"
            "Planned: one podcast series, two published podcast episodes, one draft, "
            "two playlists, playlist links and one like.\n"
            "Original user tracks and existing files will not be replaced.\n"
            "Demo audio is synthetic, not a licensed commercial music catalog."
        )
        self.stdout.write(plan)
        if not options["apply"]:
            self.stdout.write(self.style.WARNING("DRY RUN: nothing written. Re-run with --apply to create missing items."))
            return

        created_files = []
        try:
            with transaction.atomic():
                category = Category.objects.filter(slug="podcast").first()
                if category is None:
                    category, _ = Category.objects.get_or_create(
                        slug="avakhane-showcase-podcast", defaults={"title": "پادکست نمایشی آواخانه"}
                    )
                series, _ = PodcastSeries.objects.get_or_create(
                    owner=owner,
                    title=SERIES_TITLE,
                    defaults={"description": f"{MARKER} مجموعه دو قسمتی با فایل‌های صوتی آزمایشی."},
                )

                episodes = []
                for spec in TRACKS:
                    track = AudioTrack.objects.filter(owner=owner, title=spec["title"]).first()
                    if track is None:
                        track = AudioTrack(
                            owner=owner, title=spec["title"],
                            description=f"{MARKER} {spec['description']}",
                            category=category, kind=AudioTrack.Kind.PODCAST,
                            status=spec["status"],
                            series=series if spec["status"] == AudioTrack.Status.PUBLISHED else None,
                        )
                        try:
                            with (source_dir / spec["audio"]).open("rb") as audio_stream:
                                track.audio_file.save(spec["audio"], File(audio_stream), save=False)
                                created_files.append((track.audio_file.storage, track.audio_file.name))
                            with (source_dir / spec["cover"]).open("rb") as cover_stream:
                                track.cover.save(spec["cover"], File(cover_stream), save=False)
                                created_files.append((track.cover.storage, track.cover.name))
                            track.full_clean()
                            track.save()
                        finally:
                            # full_clean() opens the stored files for MP3/image validation.
                            # Windows will not remove TemporaryDirectory files while open.
                            track.audio_file.close()
                            track.cover.close()
                        self.stdout.write(f"Created audio: {track.title}")
                    else:
                        self.stdout.write(f"Kept existing showcase track unchanged: {track.title}")
                    if track.status == AudioTrack.Status.PUBLISHED and track.series_id == series.pk:
                        episodes.append(track)

                all_public = list(AudioTrack.objects.filter(status=AudioTrack.Status.PUBLISHED)
                                  .order_by("id")[:30])
                sample_tracks = all_public[:4]
                demo_episodes = episodes[:]
                for index, title in enumerate(PLAYLIST_TITLES):
                    playlist, created = Playlist.objects.get_or_create(owner=owner, title=title)
                    if created:
                        tracks = sample_tracks if index == 0 else demo_episodes
                        for track in tracks:
                            PlaylistItem.objects.get_or_create(playlist=playlist, track=track)
                        self.stdout.write(f"Created playlist with {len(tracks)} entries: {title}")
                    else:
                        self.stdout.write(f"Kept existing playlist unchanged: {title}")
                if episodes:
                    TrackLike.objects.get_or_create(user=owner, track=episodes[0])
        except Exception:
            # Database rollback does not roll back files in storage.
            for storage, filename in created_files:
                try:
                    storage.delete(filename)
                except OSError:
                    self.stderr.write(f"Warning: could not clean new media file {filename}")
            raise
        self.stdout.write(self.style.SUCCESS("Showcase data applied. Re-run safely: existing items are preserved."))

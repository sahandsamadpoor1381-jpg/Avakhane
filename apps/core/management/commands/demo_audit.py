"""Read-only audit of the local university demo. Never alters media or database."""
from pathlib import Path

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError

from apps.audio.models import AudioTrack, Category, Playlist, PodcastSeries


class Command(BaseCommand):
    help = "Read-only check of the React build, demo content and uploaded media."

    def add_arguments(self, parser):
        parser.add_argument(
            "--strict", action="store_true",
            help="Return a nonzero exit code if the React build or referenced media is missing.",
        )
        parser.add_argument(
            "--skip-build-check", action="store_true",
            help="Only verify database and media; useful during development before npm run build.",
        )

    def handle(self, *args, **options):
        problems = []
        self.stdout.write("AVAKHANEH DEMO AUDIT (read-only)")

        if not options["skip_build_check"]:
            compiled_index = Path(settings.BASE_DIR) / "static" / "frontend" / "index.html"
            if compiled_index.is_file():
                self.stdout.write(self.style.SUCCESS("OK React build: static/frontend/index.html"))
            else:
                problems.append("React build is missing. Run `npm run build` in frontend/.")

        self.stdout.write(
            "Database counts: users={users}, categories={categories}, tracks={tracks}, "
            "published={published}, drafts={drafts}, podcast_series={series}, playlists={playlists}".format(
                users=get_user_model().objects.count(),
                categories=Category.objects.count(),
                tracks=AudioTrack.objects.count(),
                published=AudioTrack.objects.filter(status=AudioTrack.Status.PUBLISHED).count(),
                drafts=AudioTrack.objects.filter(status=AudioTrack.Status.DRAFT).count(),
                series=PodcastSeries.objects.count(),
                playlists=Playlist.objects.count(),
            )
        )

        referenced = set()
        missing = []
        for track in AudioTrack.objects.only("id", "audio_file", "cover").iterator():
            for field_name in ("audio_file", "cover"):
                field = getattr(track, field_name)
                if not field:
                    if field_name == "audio_file":
                        missing.append(f"track #{track.pk}: no audio file referenced")
                    continue
                # FileField.name is a relative storage name, not a URL.
                referenced.add(field.name.replace("\\", "/"))
                try:
                    exists = field.storage.exists(field.name)
                except (OSError, ValueError, NotImplementedError):
                    exists = False
                if not exists:
                    missing.append(f"track #{track.pk}: missing {field_name} (file unavailable)")

        for problem in missing:
            problems.append(problem)
        self.stdout.write(f"Media references: {len(referenced)} unique paths; missing: {len(missing)}")

        media_root = Path(settings.MEDIA_ROOT)
        if media_root.is_dir():
            # Read-only inventory. Never remove files, even if unreferenced.
            actual_files = {
                path.relative_to(media_root).as_posix()
                for path in media_root.rglob("*") if path.is_file()
            }
            orphaned = actual_files - referenced
            self.stdout.write(
                f"Local media inventory: {len(actual_files)} files; "
                f"unreferenced: {len(orphaned)} (informational, no files deleted)"
            )
        else:
            self.stdout.write("Local media folder does not exist yet.")

        for problem in problems:
            self.stderr.write(self.style.WARNING("ISSUE: " + problem))

        if problems and options["strict"]:
            raise CommandError(f"Demo audit failed: {len(problems)} issue(s). No data was changed.")
        if not problems:
            self.stdout.write(self.style.SUCCESS("Demo audit passed. No missing referenced files found."))
        else:
            self.stdout.write("Demo audit completed with issues. No data was changed.")

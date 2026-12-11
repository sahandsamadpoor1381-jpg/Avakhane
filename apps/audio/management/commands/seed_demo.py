from pathlib import Path
from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.files import File
from django.core.management.base import BaseCommand, CommandError
from apps.audio.models import AudioTrack, Category


class Command(BaseCommand):
    help = "Load two original audio samples for the offline demo (idempotent)."

    def add_arguments(self, parser):
        parser.add_argument("--username", help="Existing user that will own demo tracks")

    def handle(self, *args, **options):
        User = get_user_model()
        username = options.get("username")
        if username:
            owner = User.objects.filter(username=username).first()
        else:
            owner = User.objects.filter(is_superuser=True).order_by("id").first()
        if owner is None:
            raise CommandError("Create a superuser first or pass --username EXISTING_USER.")

        specs = [
            ("music", "موسیقی", "صدای صبح", "نمونه صوتی تولیدشده برای نمایش اولیه", "morning.mp3", "morning.jpg", AudioTrack.Kind.MUSIC),
            ("stories", "روایت", "روایت کوتاه", "نمونه صوتی دوم؛ صدای آزمایشی بدون حق نشر", "story.mp3", "story.jpg", AudioTrack.Kind.PODCAST),
        ]
        source = Path(settings.BASE_DIR) / "demo_assets"
        for slug, category_title, title, description, mp3_name, cover_name, kind in specs:
            category, _ = Category.objects.get_or_create(slug=slug, defaults={"title": category_title})
            if AudioTrack.objects.filter(owner=owner, title=title).exists():
                self.stdout.write(f"Skipped existing: {title}")
                continue
            with (source / mp3_name).open("rb") as audio_stream, (source / cover_name).open("rb") as image_stream:
                track = AudioTrack(
                    title=title,
                    description=description,
                    category=category,
                    kind=kind,
                    owner=owner,
                    status=AudioTrack.Status.PUBLISHED,
                )
                track.audio_file = File(audio_stream, name=mp3_name)
                track.cover = File(image_stream, name=cover_name)
                track.full_clean()
                track.save()
            self.stdout.write(self.style.SUCCESS(f"Created: {title}"))

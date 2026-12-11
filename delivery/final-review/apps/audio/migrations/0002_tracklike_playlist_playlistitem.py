from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ("audio", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="TrackLike",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("track", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="likes", to="audio.audiotrack")),
                ("user", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="track_likes", to=settings.AUTH_USER_MODEL)),
            ],
            options={"constraints": [models.UniqueConstraint(fields=("user", "track"), name="unique_user_track_like")]},
        ),
        migrations.CreateModel(
            name="Playlist",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("title", models.CharField(max_length=100)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("owner", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="playlists", to=settings.AUTH_USER_MODEL)),
            ],
            options={"ordering": ["-created_at", "-id"]},
        ),
        migrations.CreateModel(
            name="PlaylistItem",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("playlist", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="items", to="audio.playlist")),
                ("track", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="playlist_items", to="audio.audiotrack")),
            ],
            options={"ordering": ["created_at", "id"], "constraints": [models.UniqueConstraint(fields=("playlist", "track"), name="unique_playlist_track")]},
        ),
    ]

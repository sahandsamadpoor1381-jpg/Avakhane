from django.conf import settings
from django.db import models
from django.core.exceptions import ValidationError
from .validators import validate_cover_upload, validate_mp3_upload


class Category(models.Model):
    title = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=80, unique=True)

    class Meta:
        ordering = ["title"]
        verbose_name_plural = "Categories"

    def __str__(self):
        return self.title


class PodcastSeries(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="podcast_series")
    title = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]
        verbose_name_plural = "Podcast series"

    def __str__(self):
        return self.title


class AudioTrack(models.Model):
    class Kind(models.TextChoices):
        MUSIC = "music", "موسیقی"
        PODCAST = "podcast", "پادکست"
        OTHER = "other", "سایر"

    class Status(models.TextChoices):
        DRAFT = "draft", "پیش‌نویس"
        PUBLISHED = "published", "منتشرشده"

    title = models.CharField(max_length=160)
    description = models.TextField(blank=True)
    kind = models.CharField(max_length=16, choices=Kind.choices, default=Kind.MUSIC)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.DRAFT, db_index=True)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="audio_tracks")
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="tracks")
    series = models.ForeignKey(PodcastSeries, on_delete=models.SET_NULL, null=True, blank=True, related_name="episodes")
    audio_file = models.FileField(upload_to="audio/%Y/%m/", validators=[validate_mp3_upload])
    cover = models.ImageField(upload_to="covers/%Y/%m/", blank=True, validators=[validate_cover_upload])
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]

    def clean(self):
        super().clean()
        if self.series_id:
            if self.kind != self.Kind.PODCAST:
                raise ValidationError({"series": "Only podcast episodes may belong to a series."})
            if self.owner_id and self.series.owner_id != self.owner_id:
                raise ValidationError({"series": "The series must belong to the episode owner."})

    def __str__(self):
        return self.title


class TrackLike(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="track_likes")
    track = models.ForeignKey(AudioTrack, on_delete=models.CASCADE, related_name="likes")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["user", "track"], name="unique_user_track_like")]


class Playlist(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="playlists")
    title = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at", "-id"]

    def __str__(self):
        return self.title


class PlaylistItem(models.Model):
    playlist = models.ForeignKey(Playlist, on_delete=models.CASCADE, related_name="items")
    track = models.ForeignKey(AudioTrack, on_delete=models.CASCADE, related_name="playlist_items")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["playlist", "track"], name="unique_playlist_track")]
        ordering = ["created_at", "id"]

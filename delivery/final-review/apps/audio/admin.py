from django.contrib import admin
from .models import AudioTrack, Category, TrackLike, Playlist, PlaylistItem, PodcastSeries


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("title", "slug")
    search_fields = ("title",)
    prepopulated_fields = {"slug": ("title",)}


@admin.register(AudioTrack)
class AudioTrackAdmin(admin.ModelAdmin):
    list_display = ("title", "owner", "category", "kind", "status", "series", "created_at")
    list_filter = ("status", "kind", "category")
    search_fields = ("title", "owner__username")
    list_select_related = ("owner", "category")
    readonly_fields = ("created_at",)
    fieldsets = (
        ("Content", {"fields": ("title", "description", "kind", "category", "series", "status")}),
        ("Files", {"fields": ("audio_file", "cover")}),
        ("Ownership", {"fields": ("owner", "created_at")}),
    )


@admin.register(TrackLike)
class TrackLikeAdmin(admin.ModelAdmin):
    list_display = ("user", "track", "created_at")
    list_select_related = ("user", "track")


class PlaylistItemInline(admin.TabularInline):
    model = PlaylistItem
    extra = 0


@admin.register(Playlist)
class PlaylistAdmin(admin.ModelAdmin):
    list_display = ("title", "owner", "created_at")
    list_select_related = ("owner",)
    inlines = [PlaylistItemInline]


@admin.register(PodcastSeries)
class PodcastSeriesAdmin(admin.ModelAdmin):
    list_display = ("title", "owner", "created_at")
    search_fields = ("title", "owner__username")
    list_select_related = ("owner",)

from rest_framework import serializers

from .models import AudioTrack, Category


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "title", "slug"]


class AudioTrackSerializer(serializers.ModelSerializer):
    owner_username = serializers.CharField(source="owner.username", read_only=True)
    category = CategorySerializer(read_only=True)
    kind_label = serializers.CharField(source="get_kind_display", read_only=True)
    series = serializers.SerializerMethodField()
    audio_url = serializers.SerializerMethodField()
    cover_url = serializers.SerializerMethodField()

    class Meta:
        model = AudioTrack
        fields = [
            "id", "title", "description", "kind", "kind_label", "status",
            "owner_username", "category", "series", "audio_url", "cover_url", "created_at",
        ]

    def get_series(self, obj):
        return {"id": obj.series_id, "title": obj.series.title} if obj.series_id else None

    def get_audio_url(self, obj):
        return f"/api/tracks/{obj.pk}/stream/" if obj.audio_file else None

    def get_cover_url(self, obj):
        return f"/api/tracks/{obj.pk}/cover/" if obj.cover else None

from rest_framework import serializers

from .models import AudioTrack, Category, PodcastSeries
from .validators import validate_cover_upload, validate_mp3_upload


class AudioTrackWriteSerializer(serializers.ModelSerializer):
    category = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all())
    audio_file = serializers.FileField(validators=[validate_mp3_upload], required=False)
    cover = serializers.ImageField(validators=[validate_cover_upload], required=False, allow_null=True)
    series = serializers.PrimaryKeyRelatedField(queryset=PodcastSeries.objects.none(), required=False, allow_null=True)

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            self.fields["series"].queryset = PodcastSeries.objects.filter(owner=request.user)

    class Meta:
        model = AudioTrack
        fields = ["title", "description", "kind", "status", "category", "series", "audio_file", "cover"]
        extra_kwargs = {
            "title": {"required": True, "allow_blank": False},
        }

    def validate(self, attrs):
        if self.instance is None and not attrs.get("audio_file"):
            raise serializers.ValidationError({"audio_file": ["انتخاب فایل MP3 الزامی است."]})
        if self.instance is not None and "audio_file" in attrs:
            raise serializers.ValidationError({"audio_file": ["فایل صوتی قابل جایگزینی نیست؛ اثر جدید ایجاد کنید."]})
        series = attrs.get("series", self.instance.series if self.instance else None)
        kind = attrs.get("kind", self.instance.kind if self.instance else AudioTrack.Kind.MUSIC)
        if series and kind != AudioTrack.Kind.PODCAST:
            raise serializers.ValidationError({"series": ["فقط آثار از نوع پادکست می‌توانند عضو مجموعه باشند."]})
        if series and series.owner_id != self.context["request"].user.id:
            raise serializers.ValidationError({"series": ["مجموعه باید متعلق به خودتان باشد."]})
        return attrs

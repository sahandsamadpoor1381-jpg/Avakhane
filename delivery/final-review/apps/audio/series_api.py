"""Public podcast series / creators; owner-only series management."""
from django.contrib.auth import get_user_model
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from rest_framework import serializers
from rest_framework.authentication import SessionAuthentication
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .api_serializers import AudioTrackSerializer
from .models import AudioTrack, PodcastSeries


class SeriesWriteSerializer(serializers.ModelSerializer):
    description = serializers.CharField(max_length=5000, required=False, allow_blank=True)
    class Meta:
        model = PodcastSeries
        fields = ["title", "description"]
        extra_kwargs = {"title": {"allow_blank": False, "trim_whitespace": True}}

    def validate_title(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("نام مجموعه الزامی است.")
        return value


def series_payload(series, *, private=False):
    visible = series.episodes.all() if private else series.episodes.filter(status=AudioTrack.Status.PUBLISHED)
    episodes = visible.select_related("owner", "category", "series").order_by("created_at", "id")
    return {
        "id": series.pk,
        "title": series.title,
        "description": series.description,
        "owner_username": series.owner.username,
        "episode_count": episodes.count(),
        "episodes": AudioTrackSerializer(episodes, many=True).data,
        "created_at": series.created_at.isoformat(),
    }


@api_view(["GET"])
@permission_classes([AllowAny])
def public_series(request):
    query = request.query_params.get("q", "").strip()[:100]
    rows = (PodcastSeries.objects.filter(episodes__status=AudioTrack.Status.PUBLISHED)
            .select_related("owner").annotate(
                episode_count=Count("episodes", filter=Q(episodes__status=AudioTrack.Status.PUBLISHED), distinct=True)
            ).distinct())
    if query:
        rows = rows.filter(Q(title__icontains=query) | Q(owner__username__icontains=query))
    standalone = (AudioTrack.objects.filter(
        kind=AudioTrack.Kind.PODCAST,
        status=AudioTrack.Status.PUBLISHED, series__isnull=True,
    ).select_related("owner", "category", "series"))
    if query:
        standalone = standalone.filter(
            Q(title__icontains=query) | Q(description__icontains=query) | Q(owner__username__icontains=query)
        )
    return Response({"standalone_tracks": AudioTrackSerializer(standalone[:100], many=True).data, "series": [
        {"id": item.pk, "title": item.title, "description": item.description,
         "owner_username": item.owner.username, "episode_count": item.episode_count}
        for item in rows[:100]
    ]})


@api_view(["GET"])
@permission_classes([AllowAny])
def public_series_detail(request, pk):
    series = get_object_or_404(
        PodcastSeries.objects.select_related("owner").filter(episodes__status=AudioTrack.Status.PUBLISHED).distinct(),
        pk=pk,
    )
    return Response(series_payload(series))


@api_view(["GET"])
@permission_classes([AllowAny])
def public_creator(request, username):
    user = get_object_or_404(get_user_model(), username=username)
    tracks = (AudioTrack.objects.filter(owner=user, status=AudioTrack.Status.PUBLISHED)
              .select_related("owner", "category", "series"))[:100]
    return Response({"username": user.username, "tracks": AudioTrackSerializer(tracks, many=True).data})


@api_view(["GET", "POST"])
@authentication_classes([SessionAuthentication])
@permission_classes([IsAuthenticated])
def my_series(request):
    if request.method == "GET":
        rows = PodcastSeries.objects.filter(owner=request.user).select_related("owner")
        return Response({"series": [series_payload(row, private=True) for row in rows]})
    serializer = SeriesWriteSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    series = serializer.save(owner=request.user)
    return Response(series_payload(series, private=True), status=201)


@api_view(["GET", "PATCH", "DELETE"])
@authentication_classes([SessionAuthentication])
@permission_classes([IsAuthenticated])
def my_series_detail(request, pk):
    series = get_object_or_404(PodcastSeries.objects.select_related("owner"), pk=pk, owner=request.user)
    if request.method == "GET":
        return Response(series_payload(series, private=True))
    if request.method == "DELETE":
        series.delete()  # Episodes are kept and their series FK becomes NULL.
        return Response(status=204)
    serializer = SeriesWriteSerializer(series, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(series_payload(series, private=True))

"""Authenticated likes and private playlist endpoints."""
from django.shortcuts import get_object_or_404
from rest_framework.authentication import SessionAuthentication
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .api_serializers import AudioTrackSerializer
from .models import AudioTrack, Playlist, PlaylistItem, TrackLike


def visible_tracks(queryset):
    return queryset.filter(status=AudioTrack.Status.PUBLISHED).select_related("owner", "category", "series")


def playlist_payload(playlist, include_tracks=False):
    payload = {"id": playlist.pk, "title": playlist.title, "created_at": playlist.created_at.isoformat()}
    if include_tracks:
        items = (playlist.items.filter(track__status=AudioTrack.Status.PUBLISHED)
                 .select_related("track__owner", "track__category", "track__series").order_by("created_at", "pk"))
        payload["tracks"] = [AudioTrackSerializer(item.track).data for item in items]
    return payload


@api_view(["GET"])
@authentication_classes([SessionAuthentication])
@permission_classes([IsAuthenticated])
def my_likes(request):
    tracks = visible_tracks(AudioTrack.objects.filter(likes__user=request.user)).order_by("-likes__created_at")
    return Response({"tracks": AudioTrackSerializer(tracks, many=True).data})


@api_view(["PUT", "DELETE"])
@authentication_classes([SessionAuthentication])
@permission_classes([IsAuthenticated])
def track_like(request, pk):
    track = get_object_or_404(AudioTrack, pk=pk, status=AudioTrack.Status.PUBLISHED)
    if request.method == "PUT":
        TrackLike.objects.get_or_create(user=request.user, track=track)
        return Response({"liked": True})
    TrackLike.objects.filter(user=request.user, track=track).delete()
    return Response({"liked": False})


@api_view(["GET", "POST"])
@authentication_classes([SessionAuthentication])
@permission_classes([IsAuthenticated])
def playlists(request):
    if request.method == "GET":
        data = [playlist_payload(p) for p in Playlist.objects.filter(owner=request.user)]
        return Response({"playlists": data})
    title = request.data.get("title") if isinstance(request.data, dict) else None
    if not isinstance(title, str) or not 1 <= len(title.strip()) <= 100:
        return Response({"detail": "نام پلی‌لیست باید بین ۱ تا ۱۰۰ نویسه باشد."}, status=400)
    playlist = Playlist.objects.create(owner=request.user, title=title.strip())
    return Response(playlist_payload(playlist, include_tracks=True), status=201)


@api_view(["GET", "PATCH", "DELETE"])
@authentication_classes([SessionAuthentication])
@permission_classes([IsAuthenticated])
def playlist_detail(request, pk):
    playlist = get_object_or_404(Playlist, pk=pk, owner=request.user)
    if request.method == "GET":
        return Response(playlist_payload(playlist, include_tracks=True))
    if request.method == "DELETE":
        playlist.delete()
        return Response(status=204)
    title = request.data.get("title") if isinstance(request.data, dict) else None
    if not isinstance(title, str) or not 1 <= len(title.strip()) <= 100:
        return Response({"detail": "نام پلی‌لیست باید بین ۱ تا ۱۰۰ نویسه باشد."}, status=400)
    playlist.title = title.strip()
    playlist.save(update_fields=["title", "updated_at"])
    return Response(playlist_payload(playlist, include_tracks=True))


@api_view(["POST"])
@authentication_classes([SessionAuthentication])
@permission_classes([IsAuthenticated])
def playlist_add(request, pk):
    playlist = get_object_or_404(Playlist, pk=pk, owner=request.user)
    track_id = request.data.get("track_id") if isinstance(request.data, dict) else None
    if isinstance(track_id, bool) or not isinstance(track_id, int) or track_id <= 0:
        return Response({"detail": "شناسه اثر معتبر نیست."}, status=400)
    track = get_object_or_404(AudioTrack, pk=track_id, status=AudioTrack.Status.PUBLISHED)
    PlaylistItem.objects.get_or_create(playlist=playlist, track=track)
    return Response(playlist_payload(playlist, include_tracks=True))


@api_view(["DELETE"])
@authentication_classes([SessionAuthentication])
@permission_classes([IsAuthenticated])
def playlist_remove(request, pk, track_id):
    playlist = get_object_or_404(Playlist, pk=pk, owner=request.user)
    PlaylistItem.objects.filter(playlist=playlist, track_id=track_id).delete()
    return Response(status=204)

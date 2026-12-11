"""Serve media through ownership-aware URLs rather than public /media paths.

This streaming implementation supports single HTTP byte ranges for browser seeking.
It is designed for the local university demo, not a high-traffic media CDN.
"""
import re

from django.http import Http404, HttpResponse, StreamingHttpResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.http import require_safe
from PIL import Image, UnidentifiedImageError

from .models import AudioTrack

RANGE = re.compile(r"^bytes=(\d*)-(\d*)$")
CHUNK_BYTES = 64 * 1024


def _authorized_track(request, pk):
    track = get_object_or_404(AudioTrack, pk=pk)
    if track.status != AudioTrack.Status.PUBLISHED and not (
        request.user.is_authenticated and (request.user.pk == track.owner_id or request.user.is_staff)
    ):
        raise Http404
    return track


def _chunks(handle, length):
    try:
        remaining = length
        while remaining > 0:
            piece = handle.read(min(CHUNK_BYTES, remaining))
            if not piece:
                break
            remaining -= len(piece)
            yield piece
    finally:
        handle.close()


def _base_response(response, filename, private):
    response["X-Content-Type-Options"] = "nosniff"
    response["Content-Disposition"] = f'inline; filename="{filename}"'
    response["Cache-Control"] = "private, no-store" if private else "public, max-age=60"
    return response


@require_safe
def stream_audio(request, pk):
    track = _authorized_track(request, pk)
    if not track.audio_file:
        raise Http404
    field = track.audio_file
    try:
        size = field.storage.size(field.name)
        handle = field.storage.open(field.name, "rb")
    except (FileNotFoundError, OSError, ValueError):
        raise Http404 from None

    private = track.status != AudioTrack.Status.PUBLISHED
    raw_range = request.headers.get("Range")
    start, end = 0, size - 1
    if raw_range is not None:
        match = RANGE.fullmatch(raw_range.strip())
        if not match or size == 0 or (not match[1] and not match[2]):
            handle.close()
            response = HttpResponse(status=416)
            response["Content-Range"] = f"bytes */{size}"
            return _base_response(response, f"track-{track.pk}.mp3", private)
        first, last = match.groups()
        # Reject pathologically long numeric ranges before integer conversion.
        if len(first) > 18 or len(last) > 18:
            handle.close()
            response = HttpResponse(status=416)
            response["Content-Range"] = f"bytes */{size}"
            return _base_response(response, f"track-{track.pk}.mp3", private)
        if first:
            start = int(first)
            end = int(last) if last else size - 1
        else:
            suffix = int(last)
            start = max(0, size - suffix)
            end = size - 1
        if start >= size or start > end or (not first and int(last) == 0):
            handle.close()
            response = HttpResponse(status=416)
            response["Content-Range"] = f"bytes */{size}"
            return _base_response(response, f"track-{track.pk}.mp3", private)
        end = min(end, size - 1)
    handle.seek(start)
    length = max(0, end - start + 1)
    response = StreamingHttpResponse(_chunks(handle, length), status=206 if raw_range else 200, content_type="audio/mpeg")
    response["Accept-Ranges"] = "bytes"
    response["Content-Length"] = str(length)
    if raw_range:
        response["Content-Range"] = f"bytes {start}-{end}/{size}"
    return _base_response(response, f"track-{track.pk}.mp3", private)


@require_safe
def stream_cover(request, pk):
    track = _authorized_track(request, pk)
    if not track.cover:
        raise Http404
    field = track.cover
    try:
        handle = field.storage.open(field.name, "rb")
        with Image.open(handle) as img:
            format_name = img.format
        size = field.storage.size(field.name)
        handle.seek(0)
    except (FileNotFoundError, OSError, ValueError, UnidentifiedImageError):
        raise Http404 from None
    types = {"JPEG": "image/jpeg", "PNG": "image/png", "WEBP": "image/webp"}
    if format_name not in types:
        handle.close()
        raise Http404
    response = StreamingHttpResponse(_chunks(handle, size), content_type=types[format_name])
    response["Content-Length"] = str(size)
    return _base_response(response, f"cover-{track.pk}.{format_name.lower()}", track.status != AudioTrack.Status.PUBLISHED)

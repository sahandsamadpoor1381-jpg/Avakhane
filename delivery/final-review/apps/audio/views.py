from django.shortcuts import get_object_or_404, render
from .models import AudioTrack


def track_detail(request, pk):
    track = get_object_or_404(
        AudioTrack.objects.select_related("owner", "category"),
        pk=pk,
        status=AudioTrack.Status.PUBLISHED,
    )
    return render(request, "audio/detail.html", {"track": track})

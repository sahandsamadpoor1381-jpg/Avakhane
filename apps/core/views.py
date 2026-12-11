from django.core.paginator import Paginator
from django.db.models import Q
from django.shortcuts import render
from apps.audio.models import AudioTrack, Category


def home(request):
    query = request.GET.get("q", "").strip()[:100]
    category_slug = request.GET.get("category", "").strip()[:100]
    tracks = AudioTrack.objects.filter(status=AudioTrack.Status.PUBLISHED).select_related("owner", "category")
    if query:
        tracks = tracks.filter(Q(title__icontains=query) | Q(description__icontains=query) | Q(owner__username__icontains=query))
    if category_slug:
        tracks = tracks.filter(category__slug=category_slug)
    categories = Category.objects.all()
    page = Paginator(tracks, 12).get_page(request.GET.get("page"))
    return render(request, "core/home.html", {
        "page": page,
        "categories": categories,
        "query": query,
        "selected_category": category_slug,
    })

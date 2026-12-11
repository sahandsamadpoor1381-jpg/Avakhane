from django.db.models import Q
from rest_framework import generics
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny

from .api_serializers import AudioTrackSerializer, CategorySerializer
from .models import AudioTrack, Category


class CatalogPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = None


class PublicTrackList(generics.ListAPIView):
    serializer_class = AudioTrackSerializer
    permission_classes = [AllowAny]
    pagination_class = CatalogPagination

    def get_queryset(self):
        tracks = AudioTrack.objects.filter(
            status=AudioTrack.Status.PUBLISHED,
        ).select_related("owner", "category", "series")
        query = self.request.query_params.get("q", "").strip()[:100]
        category = self.request.query_params.get("category", "").strip()[:100]
        if query:
            tracks = tracks.filter(
                Q(title__icontains=query)
                | Q(description__icontains=query)
                | Q(owner__username__icontains=query)
            )
        if category:
            tracks = tracks.filter(category__slug=category)
        kind = self.request.query_params.get("kind", "").strip()
        if kind in AudioTrack.Kind.values:
            tracks = tracks.filter(kind=kind)
        return tracks


class PublicTrackDetail(generics.RetrieveAPIView):
    serializer_class = AudioTrackSerializer
    permission_classes = [AllowAny]
    queryset = AudioTrack.objects.filter(
        status=AudioTrack.Status.PUBLISHED,
    ).select_related("owner", "category", "series")


class PublicCategoryList(generics.ListAPIView):
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]
    queryset = Category.objects.all()
    pagination_class = None

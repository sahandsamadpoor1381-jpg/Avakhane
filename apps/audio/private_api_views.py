from django.db import transaction
from rest_framework import generics
from rest_framework.authentication import SessionAuthentication
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .api_serializers import AudioTrackSerializer
from .models import AudioTrack
from .write_serializers import AudioTrackWriteSerializer


class OwnerTrackMixin:
    authentication_classes = [SessionAuthentication]
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        return AudioTrack.objects.filter(owner=self.request.user).select_related("owner", "category", "series")


class MyTrackListCreate(OwnerTrackMixin, generics.ListCreateAPIView):
    pagination_class = None

    def get_serializer_class(self):
        return AudioTrackWriteSerializer if self.request.method == "POST" else AudioTrackSerializer

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        instance = serializer.save(owner=request.user)
        result = AudioTrackSerializer(instance, context=self.get_serializer_context()).data
        return Response(result, status=status.HTTP_201_CREATED)


class MyTrackDetail(OwnerTrackMixin, generics.RetrieveUpdateDestroyAPIView):
    http_method_names = ["get", "patch", "delete", "head", "options"]

    def get_serializer_class(self):
        return AudioTrackSerializer if self.request.method == "GET" else AudioTrackWriteSerializer

    def partial_update(self, request, *args, **kwargs):
        response = super().partial_update(request, *args, **kwargs)
        instance = self.get_object()
        response.data = AudioTrackSerializer(instance, context=self.get_serializer_context()).data
        return response

    def perform_destroy(self, instance):
        file_refs = [(field.storage, field.name) for field in (instance.audio_file, instance.cover) if field and field.name]
        with transaction.atomic():
            instance.delete()
            for storage, name in file_refs:
                transaction.on_commit(lambda storage=storage, name=name: storage.delete(name))

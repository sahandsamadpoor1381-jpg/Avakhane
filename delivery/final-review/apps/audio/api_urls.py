from django.urls import path

from .private_api_views import MyTrackDetail, MyTrackListCreate
from .secure_media import stream_audio, stream_cover
from . import series_api
from . import interaction_api
from .api_views import PublicCategoryList, PublicTrackDetail, PublicTrackList

urlpatterns = [
    path("podcasts/", series_api.public_series, name="api_public_series"),
    path("podcasts/<int:pk>/", series_api.public_series_detail, name="api_public_series_detail"),
    path("creators/<str:username>/", series_api.public_creator, name="api_public_creator"),
    path("my/series/", series_api.my_series, name="api_my_series"),
    path("my/series/<int:pk>/", series_api.my_series_detail, name="api_my_series_detail"),
    path("tracks/<int:pk>/stream/", stream_audio, name="api_track_stream"),
    path("tracks/<int:pk>/cover/", stream_cover, name="api_track_cover"),
    path("my/likes/", interaction_api.my_likes, name="api_my_likes"),
    path("tracks/<int:pk>/like/", interaction_api.track_like, name="api_track_like"),
    path("my/playlists/", interaction_api.playlists, name="api_playlists"),
    path("my/playlists/<int:pk>/", interaction_api.playlist_detail, name="api_playlist_detail"),
    path("my/playlists/<int:pk>/items/", interaction_api.playlist_add, name="api_playlist_add"),
    path("my/playlists/<int:pk>/items/<int:track_id>/", interaction_api.playlist_remove, name="api_playlist_remove"),
    path("my/tracks/", MyTrackListCreate.as_view(), name="api_my_tracks"),
    path("my/tracks/<int:pk>/", MyTrackDetail.as_view(), name="api_my_track_detail"),
    path("tracks/", PublicTrackList.as_view(), name="api_track_list"),
    path("tracks/<int:pk>/", PublicTrackDetail.as_view(), name="api_track_detail"),
    path("categories/", PublicCategoryList.as_view(), name="api_category_list"),
]

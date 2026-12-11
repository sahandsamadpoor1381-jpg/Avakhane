from django.urls import path
from .views import track_detail

app_name = "audio"
urlpatterns = [path("<int:pk>/", track_detail, name="detail")]

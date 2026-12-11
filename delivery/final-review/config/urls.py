from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path

from apps.core.react_views import react_index

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("apps.audio.api_urls")),
    path("api/auth/", include("apps.accounts.api_urls")),
    # The old Django pages stay available for comparison and safe rollback.
    path("legacy/audio/", include("apps.audio.urls")),
    path("legacy/", include("apps.core.urls")),
    # Build the React application with `npm run build` for port 8000.
    re_path(r"^(?!(?:admin|api|legacy|media|static)/).*$", react_index, name="react_app"),
]

# Never expose uploaded media directly: access is controlled by /api/tracks/<id>/stream|cover/.

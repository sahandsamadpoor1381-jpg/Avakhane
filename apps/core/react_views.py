from django.conf import settings
from django.http import HttpResponse
from django.shortcuts import render


def react_index(request):
    """Serve the compiled React app during the local Django demo."""
    index = settings.BASE_DIR / "static" / "frontend" / "index.html"
    if not index.is_file():
        return HttpResponse(
            "React is not built. Use http://127.0.0.1:5173/ during development, "
            "or run `npm run build` inside the frontend directory.",
            status=503,
            content_type="text/plain; charset=utf-8",
        )
    return render(request, "frontend/index.html")

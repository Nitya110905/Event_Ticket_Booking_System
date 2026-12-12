from django.urls import include, path, re_path

from .views import not_found

urlpatterns = [
    path("api/auth/", include("accounts.urls")),
    path("api/", include("events.urls")),
    path("api/", include("bookings.urls")),
    re_path(r"^api/.*$", not_found),
]

handler404 = "config.views.not_found"
handler500 = "config.views.server_error"

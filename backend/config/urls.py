"""
Root URL configuration.

    /api/...           JSON API used by the React frontend
    /<admin path>/     Django admin back office (superusers only). The path
                       comes from DJANGO_ADMIN_URL so it is not the
                       predictable "/admin/" that bots probe.
"""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

admin.site.site_header = "Road Safety Learning Platform: Administration"
admin.site.site_title = "Road Safety admin"

urlpatterns = [
    path(settings.ADMIN_URL, admin.site.urls),
    path("api/", include("config.api_urls")),
]

if settings.DEBUG:
    # In development Django serves uploaded files itself. In production
    # they are served by object storage / the web server (Phase 7).
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

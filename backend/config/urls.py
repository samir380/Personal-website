from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
    TokenVerifyView,
)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/v1/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/v1/auth/verify/', TokenVerifyView.as_view(), name='token_verify'),
    path('api/v1/profile/', include('apps.profiles.urls')),
    path('api/v1/projects/', include('apps.projects.urls')),
    path('api/v1/services/', include('apps.services.urls')),
    path('api/v1/blog/', include('apps.blog.urls')),
    path('api/v1/testimonials/', include('apps.testimonials.urls')),
    path('api/v1/contact/', include('apps.contacts.urls')),
    path('api/v1/newsletter/', include('apps.newsletter.urls')),
    path('api/v1/bookings/', include('apps.bookings.urls')),
    path('api/v1/analytics/', include('apps.analytics.urls')),
    path('api/v1/seo/', include('apps.seo.urls')),
    path('api/v1/settings/', include('apps.settings.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)

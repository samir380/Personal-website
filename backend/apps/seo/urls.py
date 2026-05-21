from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SEOSettingViewSet

router = DefaultRouter()
router.register(r'', SEOSettingViewSet, basename='seo')

urlpatterns = [
    path('', include(router.urls)),
]
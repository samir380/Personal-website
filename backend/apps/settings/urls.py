from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import WebsiteSettingViewSet

router = DefaultRouter()
router.register(r'', WebsiteSettingViewSet, basename='setting')

urlpatterns = [
    path('', include(router.urls)),
]
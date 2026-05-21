from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BlogPostViewSet, BlogCategoryViewSet

router = DefaultRouter()
router.register(r'categories', BlogCategoryViewSet, basename='blogcategory')
router.register(r'', BlogPostViewSet, basename='blogpost')

urlpatterns = [
    path('', include(router.urls)),
]
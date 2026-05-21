from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from django_filters.rest_framework import DjangoFilterBackend
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page
from .models import Project, ProjectCategory
from .serializers import (
    ProjectListSerializer, 
    ProjectDetailSerializer,
    ProjectCreateUpdateSerializer,
    ProjectCategorySerializer
)
from apps.core.permissions import IsAdminOrReadOnly

class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.all()
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'project_status', 'featured']
    search_fields = ['title', 'short_description', 'technologies']
    ordering_fields = ['created_at', 'published_at', 'sort_order']
    lookup_field = 'slug'
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    
    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return ProjectCreateUpdateSerializer
        if self.action == 'list':
            return ProjectListSerializer
        return ProjectDetailSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        if not self.request.user.is_authenticated:
            queryset = queryset.filter(published_at__isnull=False)
        return queryset.select_related('category').prefetch_related('images')
    
    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context
    
    @method_decorator(cache_page(60 * 5))
    @action(detail=False, methods=['get'])
    def featured(self, request):
        featured = self.get_queryset().filter(featured=True)[:6]
        serializer = ProjectListSerializer(featured, many=True, context={'request': request})
        return Response(serializer.data)
    
    @method_decorator(cache_page(60 * 5))
    @action(detail=False, methods=['get'])
    def by_category(self, request):
        category_slug = request.query_params.get('category')
        if not category_slug:
            return Response(
                {'error': 'Category slug required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        projects = self.get_queryset().filter(category__slug=category_slug)
        serializer = ProjectListSerializer(projects, many=True, context={'request': request})
        return Response(serializer.data)

class ProjectCategoryViewSet(viewsets.ModelViewSet):
    queryset = ProjectCategory.objects.all()
    serializer_class = ProjectCategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = 'slug'

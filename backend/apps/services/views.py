from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Service
from .serializers import ServiceSerializer
from apps.core.permissions import IsAdminOrReadOnly

class ServiceViewSet(viewsets.ModelViewSet):
    queryset = Service.objects.all()
    serializer_class = ServiceSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['is_active', 'consultation_enabled']
    search_fields = ['title', 'short_description', 'full_description']
    ordering_fields = ['sort_order', 'created_at']
    lookup_field = 'slug'
    
    def get_queryset(self):
        if not self.request.user.is_authenticated:
            return Service.objects.filter(is_active=True)
        return super().get_queryset()

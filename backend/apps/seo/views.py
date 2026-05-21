from rest_framework import viewsets
from .models import SEOSetting
from .serializers import SEOSettingSerializer
from apps.core.permissions import IsAdminOrReadOnly


class SEOSettingViewSet(viewsets.ModelViewSet):
    queryset = SEOSetting.objects.all()
    serializer_class = SEOSettingSerializer
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = 'page_identifier'
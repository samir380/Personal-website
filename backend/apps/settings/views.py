from rest_framework import status, viewsets
from rest_framework.response import Response
from .serializers import WebsiteSettingSerializer
from apps.core.permissions import IsAdminOrReadOnly
from .utils import get_setting, list_settings, set_setting


class WebsiteSettingViewSet(viewsets.ViewSet):
    serializer_class = WebsiteSettingSerializer
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = 'setting_key'

    def list(self, request):
        settings_data = list_settings()
        return Response([
            {'setting_key': key, 'setting_value': value}
            for key, value in settings_data.items()
        ])

    def retrieve(self, request, setting_key=None):
        setting_value = get_setting(setting_key, {})
        return Response({'setting_key': setting_key, 'setting_value': setting_value})

    def update(self, request, setting_key=None):
        serializer = self.serializer_class(data={
            'setting_key': setting_key,
            'setting_value': request.data.get('setting_value', {}),
        })
        serializer.is_valid(raise_exception=True)
        set_setting(setting_key, serializer.validated_data['setting_value'])
        return Response(serializer.data)

    def partial_update(self, request, setting_key=None):
        return self.update(request, setting_key=setting_key)

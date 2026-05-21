from rest_framework import serializers
from .models import SEOSetting


class SEOSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = SEOSetting
        fields = '__all__'
        read_only_fields = ['id', 'updated_at']
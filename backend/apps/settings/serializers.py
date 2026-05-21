from rest_framework import serializers


class WebsiteSettingSerializer(serializers.Serializer):
    setting_key = serializers.CharField(max_length=100)
    setting_value = serializers.JSONField()

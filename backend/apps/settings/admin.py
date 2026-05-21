from django.contrib import admin
from .models import WebsiteSetting


@admin.register(WebsiteSetting)
class WebsiteSettingAdmin(admin.ModelAdmin):
    list_display = ('setting_key', 'updated_at')
    search_fields = ('setting_key',)
    readonly_fields = ('created_at', 'updated_at')
    fields = ('setting_key', 'setting_value')

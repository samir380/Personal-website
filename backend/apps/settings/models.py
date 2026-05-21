from django.db import models
from apps.core.models import TimeStampedModel


class WebsiteSetting(TimeStampedModel):
    setting_key = models.CharField(max_length=100, unique=True, db_index=True)
    setting_value = models.JSONField(default=dict, blank=True)
    
    class Meta:
        db_table = 'website_settings'
    
    def __str__(self):
        return self.setting_key
from django.db import models
from apps.core.models import TimeStampedModel


class PageView(TimeStampedModel):
    page_path = models.CharField(max_length=500, db_index=True)
    referrer = models.URLField(max_length=500, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    session_id = models.CharField(max_length=255, blank=True, db_index=True)
    country = models.CharField(max_length=100, blank=True)
    device_type = models.CharField(max_length=20, blank=True)
    
    class Meta:
        db_table = 'page_views'
        ordering = ['-created_at']


class ResumeDownload(TimeStampedModel):
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    referrer = models.URLField(max_length=500, blank=True)
    
    class Meta:
        db_table = 'resume_downloads'
        ordering = ['-created_at']
from django.db import models
from apps.core.models import TimeStampedModel


class SEOSetting(TimeStampedModel):
    page_identifier = models.CharField(max_length=100, unique=True, db_index=True)
    meta_title = models.CharField(max_length=70, blank=True)
    meta_description = models.CharField(max_length=160, blank=True)
    og_title = models.CharField(max_length=100, blank=True)
    og_description = models.CharField(max_length=200, blank=True)
    og_image = models.ImageField(upload_to='seo/', blank=True)
    canonical_url = models.URLField(max_length=500, blank=True)
    robots_meta = models.CharField(max_length=50, default='index,follow')
    schema_markup = models.JSONField(default=dict, blank=True)
    
    class Meta:
        db_table = 'seo_settings'
    
    def __str__(self):
        return self.page_identifier
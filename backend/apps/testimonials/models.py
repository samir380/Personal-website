from django.db import models
from apps.core.models import TimeStampedModel


class Testimonial(TimeStampedModel):
    client_name = models.CharField(max_length=255)
    client_title = models.CharField(max_length=255, blank=True)
    client_company = models.CharField(max_length=255, blank=True)
    client_photo = models.ImageField(upload_to='testimonials/', blank=True)
    content = models.TextField()
    rating = models.PositiveSmallIntegerField(null=True, blank=True)
    project = models.ForeignKey(
        'projects.Project',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='testimonials'
    )
    featured = models.BooleanField(default=False, db_index=True)
    sort_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True, db_index=True)
    
    class Meta:
        db_table = 'testimonials'
        ordering = ['-featured', 'sort_order', '-created_at']
    
    def __str__(self):
        return f"{self.client_name} - {self.client_company or 'Individual'}"
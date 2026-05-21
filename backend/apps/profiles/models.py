from django.db import models
from apps.core.models import TimeStampedModel


class Profile(TimeStampedModel):
    user = models.OneToOneField('accounts.User', on_delete=models.CASCADE, related_name='profile')
    headline = models.CharField(max_length=255, blank=True)
    title = models.CharField(max_length=100, blank=True)
    short_intro = models.TextField(blank=True)
    long_bio = models.TextField(blank=True)
    founder_story = models.TextField(blank=True)
    mission_statement = models.TextField(blank=True)
    profile_photo = models.ImageField(upload_to='profiles/photos/', blank=True)
    resume = models.FileField(upload_to='profiles/resumes/', blank=True)
    location = models.CharField(max_length=100, blank=True)
    years_experience = models.PositiveIntegerField(default=0)
    social_links = models.JSONField(default=dict, blank=True)
    certifications = models.JSONField(default=list, blank=True)
    achievements = models.JSONField(default=list, blank=True)
    industries = models.JSONField(default=list, blank=True)
    
    # SEO
    meta_title = models.CharField(max_length=70, blank=True)
    meta_description = models.CharField(max_length=160, blank=True)
    og_image = models.ImageField(upload_to='profiles/og/', blank=True)
    
    class Meta:
        db_table = 'profiles'
    
    def __str__(self):
        return f"Profile: {self.user.full_name}"
from rest_framework import serializers
from .models import Profile

class ProfileSerializer(serializers.ModelSerializer):
    profile_photo_url = serializers.SerializerMethodField()
    resume_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Profile
        fields = [
            'id', 'headline', 'title', 'short_intro', 'long_bio',
            'founder_story', 'mission_statement', 'profile_photo',
            'profile_photo_url', 'resume', 'resume_url', 'location',
            'years_experience', 'social_links', 'certifications',
            'achievements', 'industries', 'meta_title',
            'meta_description', 'og_image'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_profile_photo_url(self, obj):
        if obj.profile_photo:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.profile_photo.url)
            return obj.profile_photo.url
        return None
    
    def get_resume_url(self, obj):
        if obj.resume:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.resume.url)
            return obj.resume.url
        return None

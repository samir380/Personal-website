from rest_framework import generics, parsers
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.exceptions import NotFound
from apps.accounts.models import User
from .models import Profile
from .serializers import ProfileSerializer

class ProfileDetailView(generics.RetrieveUpdateAPIView):
    queryset = Profile.objects.all()
    serializer_class = ProfileSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]
    
    def get_object(self):
        if self.request.user and self.request.user.is_authenticated:
            user = self.request.user
        else:
            user = User.objects.filter(id=1).first() or User.objects.first()

        if not user:
            raise NotFound('No profile owner is configured for this site.')

        profile, created = Profile.objects.get_or_create(
            user=user,
            defaults={
                'headline': 'Building Smart Digital Products',
                'title': 'Founder & Product Engineer',
                'short_intro': 'Premium founder portfolio',
            }
        )
        return profile

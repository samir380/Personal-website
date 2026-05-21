from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.db.models.functions import TruncDate
from django.utils import timezone
from datetime import timedelta
from django.db.models import Count
from .models import PageView, ResumeDownload
from apps.projects.models import Project
from apps.blog.models import BlogPost
from apps.contacts.models import ContactMessage
from apps.testimonials.models import Testimonial


class AnalyticsViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def dashboard(self, request):
        today = timezone.now()
        thirty_days_ago = today - timedelta(days=30)
        
        stats = {
            'total_projects': Project.objects.count(),
            'total_blog_posts': BlogPost.objects.filter(status='published').count(),
            'total_inquiries': ContactMessage.objects.count(),
            'total_testimonials': Testimonial.objects.filter(is_active=True).count(),
            'total_visitors': PageView.objects.filter(created_at__gte=thirty_days_ago).count(),
            'recent_contacts': []
        }
        
        recent = ContactMessage.objects.all()[:5]
        stats['recent_contacts'] = [
            {
                'id': str(c.id),
                'name': c.name,
                'email': c.email,
                'lead_status': c.lead_status,
                'created_at': c.created_at.isoformat()
            }
            for c in recent
        ]
        
        return Response(stats)
    
    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def track_pageview(self, request):
        data = request.data
        PageView.objects.create(
            page_path=data.get('page_path', '/'),
            referrer=data.get('referrer', ''),
            ip_address=self.get_client_ip(request),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            session_id=data.get('session_id', ''),
            country=data.get('country', ''),
            device_type=data.get('device_type', '')
        )
        return Response({'status': 'tracked'})
    
    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def track_resume(self, request):
        ResumeDownload.objects.create(
            ip_address=self.get_client_ip(request),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            referrer=request.META.get('HTTP_REFERER', '')
        )
        return Response({'status': 'tracked'})
    
    def get_client_ip(self, request):
        xff = request.META.get('HTTP_X_FORWARDED_FOR')
        if xff:
            return xff.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR')
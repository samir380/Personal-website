from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import ContactMessage
from .serializers import ContactMessageSerializer, ContactCreateSerializer
from apps.core.permissions import IsAdminOrReadOnly

class ContactMessageViewSet(viewsets.ModelViewSet):
    queryset = ContactMessage.objects.all()
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['lead_status', 'reply_status', 'source']
    ordering_fields = ['created_at']
    
    def get_serializer_class(self):
        if self.action == 'create':
            return ContactCreateSerializer
        return ContactMessageSerializer
    
    def get_permissions(self):
        if self.action == 'create':
            return [AllowAny()]
        return super().get_permissions()
    
    def perform_create(self, serializer):
        ip = self.request.META.get('HTTP_X_FORWARDED_FOR') or self.request.META.get('REMOTE_ADDR')
        user_agent = self.request.META.get('HTTP_USER_AGENT', '')
        serializer.save(ip_address=ip, user_agent=user_agent)
    
    @action(detail=True, methods=['patch'], permission_classes=[IsAuthenticated])
    def update_status(self, request, pk=None):
        contact = self.get_object()
        lead_status = request.data.get('lead_status')
        reply_status = request.data.get('reply_status')
        
        if lead_status:
            contact.lead_status = lead_status
        if reply_status:
            contact.reply_status = reply_status
        
        contact.save()
        return Response(ContactMessageSerializer(contact).data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def stats(self, request):
        stats = {
            'total': ContactMessage.objects.count(),
            'new': ContactMessage.objects.filter(lead_status='new').count(),
            'contacted': ContactMessage.objects.filter(lead_status='contacted').count(),
            'qualified': ContactMessage.objects.filter(lead_status='qualified').count(),
            'proposal': ContactMessage.objects.filter(lead_status='proposal').count(),
            'closed_won': ContactMessage.objects.filter(lead_status='closed_won').count(),
            'closed_lost': ContactMessage.objects.filter(lead_status='closed_lost').count(),
        }
        return Response(stats)

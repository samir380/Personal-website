from django.db import models
from django.core.validators import EmailValidator
from apps.core.models import TimeStampedModel


class ContactMessage(TimeStampedModel):
    LEAD_STATUS_CHOICES = [
        ('new', 'New'),
        ('contacted', 'Contacted'),
        ('qualified', 'Qualified'),
        ('proposal', 'Proposal Sent'),
        ('closed_won', 'Closed - Won'),
        ('closed_lost', 'Closed - Lost'),
    ]
    
    REPLY_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('replied', 'Replied'),
        ('no_reply', 'No Reply Needed'),
    ]
    
    name = models.CharField(max_length=255)
    email = models.EmailField(validators=[EmailValidator()])
    subject = models.CharField(max_length=255, blank=True)
    message = models.TextField()
    source = models.CharField(max_length=50, default='website')
    lead_status = models.CharField(
        max_length=20,
        choices=LEAD_STATUS_CHOICES,
        default='new',
        db_index=True
    )
    reply_status = models.CharField(
        max_length=20,
        choices=REPLY_STATUS_CHOICES,
        default='pending'
    )
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    
    class Meta:
        db_table = 'contact_messages'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} - {self.email}"
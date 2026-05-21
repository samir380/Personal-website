import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.base')
import django
django.setup()
from django.test import Client
from django.contrib.auth import get_user_model

User = get_user_model()
user, created = User.objects.get_or_create(
    email='test@example.com',
    defaults={
        'first_name': 'API',
        'last_name': 'Tester',
        'is_staff': True,
        'is_superuser': True,
    }
)
user.set_password('test1234')
user.save()

client = Client()
client.force_login(user)

res = client.put(
    '/api/v1/settings/contact_info/',
    content_type='application/json',
    data='{"setting_value":{"email":"hello@samirhq.com","whatsapp":"+1 (555) 000-0000","twitter":"","linkedin":"","github":"","facebook":"","writeup":"test"}}'
)
print(res.status_code)
print(res.content.decode())

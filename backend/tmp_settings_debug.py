import os
import re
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

client = Client(HTTP_HOST='localhost')
login_resp = client.post(
    '/api/v1/auth/login/',
    content_type='application/json',
    data='{"email": "test@example.com", "password": "test1234"}'
)
print('login status', login_resp.status_code)
print(login_resp.content.decode('utf-8', 'replace'))

access_token = None
if login_resp.status_code == 200:
    access_token = __import__('json').loads(login_resp.content.decode('utf-8')).get('access')

headers = {}
if access_token:
    headers['HTTP_AUTHORIZATION'] = f'Bearer {access_token}'

resp = client.put(
    '/api/v1/settings/contact_info/',
    content_type='application/json',
    data='{"setting_value":{"email":"hello@samirhq.com","whatsapp":"+1 (555) 000-0000","twitter":"","linkedin":"","github":"","facebook":"","writeup":"test"}}',
    **headers
)
print('status', resp.status_code)
text = resp.content.decode('utf-8', 'replace')
for label in ['Exception Type', 'Exception Value', 'Traceback']:
    idx = text.find(label)
    if idx != -1:
        print('---', label, '---')
        print(text[idx:idx+500])

with open('tmp_settings_response.html', 'w', encoding='utf-8') as f:
    f.write(text)
print('saved to tmp_settings_response.html')

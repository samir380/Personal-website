import time
from django.core.cache import cache
from django.http import JsonResponse
from .models import ActivityLog


class RateLimitMiddleware:
    """
    IP-based rate limiting for public endpoints.
    """
    def __init__(self, get_response):
        self.get_response = get_response
        self.rate_limit = 100  # requests
        self.time_window = 3600  # 1 hour

    def __call__(self, request):
        if request.path.startswith('/api/v1/contact/') or \
           request.path.startswith('/api/v1/newsletter/'):
            
            ip = self.get_client_ip(request)
            cache_key = f"rate_limit:{ip}:{request.path}"
            
            requests = cache.get(cache_key, [])
            now = time.time()
            
            # Clean old requests
            requests = [req_time for req_time in requests if now - req_time < self.time_window]
            
            if len(requests) >= self.rate_limit:
                return JsonResponse(
                    {'error': 'Rate limit exceeded. Please try again later.'},
                    status=429
                )
            
            requests.append(now)
            cache.set(cache_key, requests, self.time_window)
        
        response = self.get_response(request)
        return response

    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR')


class ActivityLogMiddleware:
    """
    Logs admin activity for audit trails.
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        
        # Only log authenticated write operations
        if request.user and request.user.is_authenticated:
            if request.method in ['POST', 'PUT', 'PATCH', 'DELETE']:
                if request.path.startswith('/api/v1/') or request.path.startswith('/admin/'):
                    try:
                        ActivityLog.objects.create(
                            user=request.user,
                            action=f"{request.method} {request.path}",
                            entity_type=self._get_entity_type(request.path),
                            ip_address=self._get_client_ip(request),
                            details={
                                'path': request.path,
                                'method': request.method,
                            }
                        )
                    except Exception:
                        # Fail silently — logging should never break the app
                        pass
        
        return response

    def _get_entity_type(self, path):
        if '/projects/' in path:
            return 'project'
        elif '/blog/' in path:
            return 'blog_post'
        elif '/services/' in path:
            return 'service'
        elif '/contacts/' in path:
            return 'contact'
        elif '/testimonials/' in path:
            return 'testimonial'
        return 'unknown'

    def _get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR')
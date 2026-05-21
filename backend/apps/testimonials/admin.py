from django.contrib import admin
from .models import Testimonial


@admin.register(Testimonial)
class TestimonialAdmin(admin.ModelAdmin):
    list_display = ('client_name', 'client_company', 'rating', 'project', 'featured', 'is_active', 'created_at')
    list_filter = ('featured', 'is_active', 'rating')
    search_fields = ('client_name', 'client_company', 'content')
    readonly_fields = ('created_at', 'updated_at')
    ordering = ('-featured', 'sort_order', '-created_at')

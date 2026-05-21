from django.contrib import admin
from .models import BlogCategory, BlogPost


@admin.register(BlogCategory)
class BlogCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'created_at')
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ('name', 'description')
    ordering = ('name',)


@admin.register(BlogPost)
class BlogPostAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'author', 'status', 'featured', 'published_at')
    list_filter = ('status', 'featured', 'category', 'author')
    search_fields = ('title', 'excerpt', 'content')
    prepopulated_fields = {'slug': ('title',)}
    readonly_fields = ('view_count', 'created_at', 'updated_at')
    fieldsets = (
        (None, {
            'fields': (
                'title', 'slug', 'excerpt', 'content', 'category', 'tags',
                'featured_image', 'author', 'status', 'featured', 'published_at'
            )
        }),
        ('SEO', {
            'fields': ('meta_title', 'meta_description', 'og_image')
        }),
    )
    ordering = ('-published_at',)

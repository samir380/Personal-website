from django.contrib import admin
from .models import ProjectCategory, Project, ProjectImage


class ProjectImageInline(admin.TabularInline):
    model = ProjectImage
    extra = 1


@admin.register(ProjectCategory)
class ProjectCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'sort_order')
    prepopulated_fields = {'slug': ('name',)}
    ordering = ('sort_order', 'name')
    search_fields = ('name', 'description')


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'project_status', 'featured', 'published_at')
    list_filter = ('project_status', 'featured', 'category')
    search_fields = ('title', 'short_description', 'full_case_study')
    prepopulated_fields = {'slug': ('title',)}
    inlines = [ProjectImageInline]
    readonly_fields = ('created_at', 'updated_at')
    ordering = ('-featured', 'sort_order', '-created_at')


@admin.register(ProjectImage)
class ProjectImageAdmin(admin.ModelAdmin):
    list_display = ('project', 'caption', 'sort_order', 'is_featured')
    list_filter = ('is_featured', 'project')
    ordering = ('project', 'sort_order')

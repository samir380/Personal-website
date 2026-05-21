from rest_framework import serializers
from .models import Project, ProjectCategory, ProjectImage

class ProjectImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectImage
        fields = ['id', 'image', 'caption', 'sort_order', 'is_featured']

class ProjectCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectCategory
        fields = ['id', 'name', 'slug', 'description']

class ProjectListSerializer(serializers.ModelSerializer):
    category = ProjectCategorySerializer(read_only=True)
    featured_image = serializers.SerializerMethodField()
    
    class Meta:
        model = Project
        fields = [
            'id', 'title', 'slug', 'short_description', 
            'category', 'technologies', 'project_status',
            'featured', 'featured_image', 'published_at'
        ]
    
    def get_featured_image(self, obj):
        featured = obj.images.filter(is_featured=True).first()
        if featured:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(featured.image.url)
            return featured.image.url
        first = obj.images.first()
        if first:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(first.image.url)
            return first.image.url
        return None

class ProjectCreateUpdateSerializer(serializers.ModelSerializer):
    images = serializers.ListField(
        child=serializers.ImageField(max_length=100000, allow_empty_file=False, use_url=False),
        write_only=True,
        required=False
    )
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=ProjectCategory.objects.all(),
        source='category',
        write_only=True,
        required=False,
        allow_null=True
    )
    
    class Meta:
        model = Project
        fields = [
            'id', 'title', 'slug', 'short_description',
            'full_case_study', 'category_id', 'technologies',
            'project_status', 'github_link', 'live_demo_link',
            'featured', 'sort_order', 'meta_title', 'meta_description',
            'published_at', 'images'
        ]
    
    def create(self, validated_data):
        images = validated_data.pop('images', [])
        project = Project.objects.create(**validated_data)
        
        for i, image in enumerate(images):
            ProjectImage.objects.create(
                project=project,
                image=image,
                sort_order=i,
                is_featured=(i == 0)
            )
        
        return project
    
    def update(self, instance, validated_data):
        images = validated_data.pop('images', None)
        
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        
        if images is not None:
            instance.images.all().delete()
            for i, image in enumerate(images):
                ProjectImage.objects.create(
                    project=instance,
                    image=image,
                    sort_order=i,
                    is_featured=(i == 0)
                )
        
        return instance

class ProjectDetailSerializer(serializers.ModelSerializer):
    category = ProjectCategorySerializer(read_only=True)
    images = ProjectImageSerializer(many=True, read_only=True)
    
    class Meta:
        model = Project
        fields = [
            'id', 'title', 'slug', 'short_description',
            'full_case_study', 'category', 'technologies',
            'project_status', 'github_link', 'live_demo_link',
            'featured', 'images', 'meta_title', 'meta_description',
            'published_at', 'created_at'
        ]

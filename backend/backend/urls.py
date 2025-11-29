from django.contrib import admin
from django.urls import path, include
from django.views.generic import TemplateView
from django.conf import settings
from django.conf.urls.static import static
from django.views.static import serve
import os

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/tasks/', include('tasks.urls')),

    # 1. Serve the HTML file at the root URL (http://127.0.0.1:8000/)
    path('', TemplateView.as_view(template_name='index.html'), name='home'),

    # 2. Explicitly serve the CSS and JS files so the HTML can find them
    path('styles.css', serve, {'document_root': settings.BASE_DIR.parent / 'frontend', 'path': 'styles.css'}),
    path('script.js', serve, {'document_root': settings.BASE_DIR.parent / 'frontend', 'path': 'script.js'}),
]
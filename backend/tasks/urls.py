from django.urls import path
from .views import AnalyzeTasksView, SuggestTasksView

# Debug print to confirm this file is loaded
print("✅ TASKS URLS LOADED") 

urlpatterns = [
    path('analyze/', AnalyzeTasksView.as_view(), name='analyze_tasks'),
    path('suggest/', SuggestTasksView.as_view(), name='suggest_tasks'),
]
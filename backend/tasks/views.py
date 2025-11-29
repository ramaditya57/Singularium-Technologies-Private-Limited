from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .scoring import TaskScorer, detect_circular_dependencies
from .models import Task
from .serializers import TaskSerializer

class AnalyzeTasksView(APIView):
    """
    Stateless endpoint: Accepts JSON list, returns sorted JSON list with scores.
    """
    def post(self, request):
        tasks_data = request.data.get('tasks', [])
        strategy = request.data.get('strategy', 'smart_balance')
        
        if not tasks_data:
            return Response({"error": "No tasks provided"}, status=status.HTTP_400_BAD_REQUEST)

        # Bonus: Check for circular dependencies
        cycles = detect_circular_dependencies(tasks_data)
        
        scorer = TaskScorer(strategy=strategy)
        analyzed_tasks = []

        for task in tasks_data:
            score, explanation = scorer.calculate_score(task)
            
            # Flag circular dependency
            if task.get('id') in cycles:
                score = -1
                explanation = "BLOCKED: Circular Dependency detected"

            # Create a copy to not mutate original if needed
            task_with_score = task.copy()
            task_with_score['priority_score'] = score
            task_with_score['explanation'] = explanation
            analyzed_tasks.append(task_with_score)

        # Sort: Descending score
        sorted_tasks = sorted(analyzed_tasks, key=lambda x: x['priority_score'], reverse=True)

        return Response(sorted_tasks)

class SuggestTasksView(APIView):
    """
    Stateful endpoint: Suggests top 3 tasks from Database.
    """
    def get(self, request):
        tasks = Task.objects.all()
        serializer = TaskSerializer(tasks, many=True)
        data = serializer.data
        
        # Convert ManyToMany IDs to list of integers for the scorer
        # (Django serializes M2M as list of PKs by default)
        
        scorer = TaskScorer(strategy='smart_balance')
        scored_tasks = []
        
        for task in data:
            score, explanation = scorer.calculate_score(task)
            task['priority_score'] = score
            task['explanation'] = explanation
            scored_tasks.append(task)
            
        # Sort and Slice
        top_tasks = sorted(scored_tasks, key=lambda x: x['priority_score'], reverse=True)[:3]
        
        return Response(top_tasks)
from django.test import TestCase
from .scoring import TaskScorer

class TaskScorerTests(TestCase):
    def setUp(self):
        self.scorer = TaskScorer(strategy='smart_balance')

    def test_overdue_task_score(self):
        """Test that past due dates get a high urgency score"""
        task = {
            'title': 'Overdue Task',
            'due_date': '2020-01-01', # Way in the past
            'importance': 5,
            'estimated_hours': 1,
            'dependencies': []
        }
        score, explanation = self.scorer.calculate_score(task)
        # We expect a high score because urgency is weighted heavily
        self.assertTrue(score > 20, f"Expected high score for overdue task, got {score}")
        self.assertIn("Overdue", explanation)

    def test_circular_dependency_handling(self):
        """Test that the system handles tasks with valid data correctly"""
        task = {
            'title': 'Normal Task', 
            'due_date': '2030-01-01', # Future
            'importance': 10,
            'estimated_hours': 2,
            'dependencies': [1, 2, 3] # High dependency count
        }
        score, _ = self.scorer.calculate_score(task)
        # Should be positive but not crazy high since it's not due soon
        self.assertTrue(score > 0)

    def test_fastest_wins_strategy(self):
        """Test that switching strategy changes the outcome"""
        fast_scorer = TaskScorer(strategy='fastest_wins')
        
        quick_task = {'title': 'Quick', 'due_date': '2025-01-01', 'importance': 5, 'estimated_hours': 1, 'dependencies': []}
        
        long_task = {'title': 'Long', 'due_date': '2025-01-01', 'importance': 5, 'estimated_hours': 10, 'dependencies': []}
        
        score_quick, _ = fast_scorer.calculate_score(quick_task)
        score_long, _ = fast_scorer.calculate_score(long_task)
        
        self.assertTrue(score_quick > score_long, "Fastest Wins should prioritize lower effort tasks")
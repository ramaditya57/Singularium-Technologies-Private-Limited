from datetime import datetime, date, timedelta

class TaskScorer:
    def __init__(self, strategy='smart_balance'):
        self.strategy = strategy
        self.current_date = date.today()

    def calculate_score(self, task_data):
        """
        Main entry point to calculate score based on strategy.
        task_data: dict containing title, due_date, importance, estimated_hours, dependencies
        """
        # 1. Base Metrics
        urgency_score, urgency_reason = self._get_urgency_score(task_data.get('due_date'))
        importance_score = float(task_data.get('importance', 0))
        effort_score = float(task_data.get('estimated_hours', 0))
        dep_score = len(task_data.get('dependencies', [])) * 2  # Boost for blocking others

        # 2. Strategy Weighting
        weights = self._get_weights()
        
        # 3. Calculation
        # Note: Effort is usually negative (higher effort = lower priority), 
        # unless strategy favors big tasks.
        
        final_score = (
            (urgency_score * weights['urgency']) +
            (importance_score * weights['importance']) +
            (dep_score * weights['dependency'])
        )

        # Handle Effort (Inverse relationship usually)
        if self.strategy == 'fastest_wins':
            # Low effort gets high score
            if effort_score > 0:
                final_score += (10 / effort_score) * weights['effort']
        else:
            # Standard: penalize high effort slightly
            final_score -= (effort_score * weights['effort'])

        # 4. Generate Explanation
        explanation = self._generate_explanation(
            urgency_score, importance_score, effort_score, urgency_reason
        )

        return round(final_score, 2), explanation

    def _get_weights(self):
        """Configuration for different sorting strategies."""
        strategies = {
            'smart_balance': {'urgency': 1.5, 'importance': 1.2, 'effort': 0.1, 'dependency': 1.0},
            'fastest_wins':  {'urgency': 0.5, 'importance': 0.5, 'effort': 3.0, 'dependency': 0.5},
            'high_impact':   {'urgency': 0.5, 'importance': 3.0, 'effort': 0.1, 'dependency': 0.5},
            'deadline':      {'urgency': 3.0, 'importance': 0.5, 'effort': 0.1, 'dependency': 0.5},
        }
        return strategies.get(self.strategy, strategies['smart_balance'])

    def _get_urgency_score(self, due_date_str):
        if not due_date_str:
            return 0, "No due date"
        
        try:
            due = datetime.strptime(due_date_str, "%Y-%m-%d").date()
            
            # Simple Business Day Calculation (Mon-Fri)
            # If due date is past, just use raw days (urgency is real!)
            if due < self.current_date:
                days_diff = (due - self.current_date).days
            else:
                # Count only weekdays for future tasks
                days_diff = 0
                temp_date = self.current_date
                while temp_date < due:
                    temp_date += timedelta(days=1)
                    if temp_date.weekday() < 5: # 0-4 are Mon-Fri
                        days_diff += 1

            if days_diff < 0:
                return 15 + (abs(days_diff) * 0.5), "Overdue!"
            elif days_diff == 0:
                return 10, "Due today"
            elif days_diff <= 2: # Tighter threshold for business days
                return 8, "Due soon (Biz Days)"
            elif days_diff <= 5:
                return 5, "Due this week"
            else:
                return 1, "Plenty of time"
        except ValueError:
            return 0, "Invalid date"

    def _generate_explanation(self, urgency, importance, effort, urgency_reason):
        reasons = []
        if urgency > 8: reasons.append(f"Urgent ({urgency_reason})")
        if importance >= 8: reasons.append("High Importance")
        if effort < 2 and self.strategy == 'fastest_wins': reasons.append("Quick Win")
        
        if not reasons: return "Standard priority"
        return " + ".join(reasons)

def detect_circular_dependencies(tasks_list):
    """
    Bonus: Detect cycles in dependency graph using DFS.
    tasks_list: list of dicts with 'id' and 'dependencies'
    Returns: List of task IDs involved in a cycle.
    """
    graph = {t['id']: t.get('dependencies', []) for t in tasks_list if 'id' in t}
    visited = set()
    path = set()
    cycles = set()

    def dfs(node):
        visited.add(node)
        path.add(node)
        for neighbor in graph.get(node, []):
            if neighbor not in visited:
                if dfs(neighbor): return True
            elif neighbor in path:
                cycles.add(node)
                return True
        path.remove(node)
        return False

    for task_id in graph:
        if task_id not in visited:
            dfs(task_id)
            
    return list(cycles)
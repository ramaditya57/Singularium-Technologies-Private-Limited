from django.db import models

class Task(models.Model):
    title = models.CharField(max_length=200)
    due_date = models.DateField(null=True, blank=True)
    estimated_hours = models.FloatField(default=1.0)
    importance = models.IntegerField(default=5) # 1-10
    # Store dependencies as a comma-separated string for simplicity in SQLite 
    # OR ManyToMany for robustness. Let's do ManyToMany for correctness.
    dependencies = models.ManyToManyField('self', blank=True, symmetrical=False)
    
    def __str__(self):
        return self.title
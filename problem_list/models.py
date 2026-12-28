from django.db import models

from account.models import User
from problem.models import Problem
from utils.models import JSONField


class ProblemList(models.Model):
    title = models.TextField()
    description = models.TextField(null=True)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE)
    visible = models.BooleanField(default=True)
    sort_order = models.IntegerField(default=0)
    # 点赞用户 id 列表
    liked_by = JSONField(default=list)
    create_time = models.DateTimeField(auto_now_add=True)
    update_time = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "problem_list"


class ProblemListItem(models.Model):
    """只引用题库题目，删除引用行不影响 Problem 本身"""
    problem_list = models.ForeignKey(ProblemList, related_name="items", on_delete=models.CASCADE)
    problem = models.ForeignKey(Problem, on_delete=models.CASCADE)
    order = models.IntegerField(default=0)

    class Meta:
        db_table = "problem_list_item"
        unique_together = ("problem_list", "problem")
        ordering = ["order", "id"]


class ProblemListAward(models.Model):
    """整单通关奖励幂等表，每人每单只发一次"""
    problem_list = models.ForeignKey(ProblemList, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    award_time = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "problem_list_award"
        unique_together = ("problem_list", "user")

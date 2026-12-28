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


class ProblemListSubmission(models.Model):
    """题单内提交的来源记录：从题单弹层交题时写入，
    提交信息过滤与题单进度都只认这里的提交"""
    problem_list = models.ForeignKey(ProblemList, on_delete=models.CASCADE)
    submission_id = models.CharField(max_length=32, db_index=True)
    problem = models.ForeignKey(Problem, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    create_time = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "problem_list_submission"


class ProblemListDone(models.Model):
    """题单内独立记账：只有题目进入题单之后的 AC 才写这里，
    题库历史提交/其他入口的提前通过不影响题单进度"""
    problem_list = models.ForeignKey(ProblemList, on_delete=models.CASCADE)
    problem = models.ForeignKey(Problem, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    create_time = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "problem_list_done"
        unique_together = ("problem_list", "problem", "user")


class ProblemListAward(models.Model):
    """整单通关奖励幂等表，每人每单只发一次"""
    problem_list = models.ForeignKey(ProblemList, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    award_time = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "problem_list_award"
        unique_together = ("problem_list", "user")

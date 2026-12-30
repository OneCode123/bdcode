from django.db import models
from account.models import User


class UserDragon(models.Model):
    """喷火龙宠物状态（1:1 挂 user）。规则见 dragon/services.py 顶部注释。"""
    user = models.OneToOneField(User, on_delete=models.CASCADE, primary_key=True)
    streak_days = models.IntegerField(default=0)      # 已结算连续打卡天数
    best_streak = models.IntegerField(default=0)      # 历史最长连击
    last_checkin_date = models.DateField(null=True)   # 最后打卡日（连/断/饿死唯一依据）
    today_ac_count = models.IntegerField(default=0)   # 今日合格 AC 数（配 today_date）
    today_date = models.DateField(null=True)
    coins_today = models.IntegerField(default=0)      # 今日已吐币（配 coins_date）
    coins_date = models.DateField(null=True)
    stage = models.SmallIntegerField(default=0)       # 0无 1幼 2少年 3青年 4壮年 5MAX
    starved_at = models.DateTimeField(null=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "user_dragon"

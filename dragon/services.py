"""
喷火龙宠物核心逻辑（惰性结算，零定时任务）

规则定稿（2026-12-30）：
- 计入条件：非比赛(contest_id=None) + 非题单内提交(无 ProblemListSubmission) +
  该用户该题历史首次 AC（与 +5🪙 同一判定）。题单/比赛 AC 一律不养龙。
- 打卡：当天第一次合格 AC 记打卡。last_checkin==昨天 → streak+1；否则 streak=1（断签重计）。
  同一天重复 AC 不重复加连击，但每次都尝试吐币。
- 形态（只升不降，除非饿死）：streak>=7 幼龙56 / >=14 少年64 / >=30 青年80 /
  >=60 壮年90 / >=90 MAX100。
- 吐币：青年+1/次(日限5)，壮年+2/次(日限10)，MAX+3/次(日限15)，计入 UserProfile.coin。
- 饿死：距最后打卡日 >=6 天（即连续 5 个整天没练）→ stage=0, streak=0。
  第 5 天当天练了还能救（streak 重计 1，形态保留）。
- 饿死后重新连续 7 天打卡 → 再次孵化。
"""
from datetime import timedelta

from django.db import transaction
from django.utils import timezone

from account.models import UserProfile

from .models import UserDragon

TH = [7, 14, 30, 60, 90]              # 达到 stage1..5 所需连续天数
PER = [0, 0, 0, 1, 2, 3]              # 每档每次合格 AC 吐币数
CAP = [0, 0, 0, 5, 10, 15]            # 每档每日吐币上限
SIZE = [0, 56, 64, 80, 90, 100]       # 每档导航宠物高度 px
NAMES = ["未获得", "幼龙", "少年龙", "青年龙", "壮年龙", "MAX龙"]
STARVE_DAYS = 6                       # 距最后打卡 >=6 天 → 饿死


def stage_of(streak):
    if streak >= 90:
        return 5
    if streak >= 60:
        return 4
    if streak >= 30:
        return 3
    if streak >= 14:
        return 2
    if streak >= 7:
        return 1
    return 0


def _roll_day(d, today):
    """跨天惰性清零"""
    if d.today_date != today:
        d.today_ac_count = 0
        d.today_date = today
    if d.coins_date != today:
        d.coins_today = 0
        d.coins_date = today


def _check_starve(d, today):
    if d.stage > 0 and d.last_checkin_date and (today - d.last_checkin_date).days >= STARVE_DAYS:
        d.stage = 0
        d.streak_days = 0
        d.starved_at = timezone.now()


def on_bank_first_ac(user_id):
    """题库新题首次 AC 时调用。返回本次吐币数。异常由调用方兜底。"""
    today = timezone.localdate()
    with transaction.atomic():
        d, _ = UserDragon.objects.select_for_update().get_or_create(user_id=user_id)
        _roll_day(d, today)
        _check_starve(d, today)
        d.today_ac_count += 1
        if d.last_checkin_date != today:
            if d.last_checkin_date == today - timedelta(days=1):
                d.streak_days += 1
            else:
                d.streak_days = 1
            d.last_checkin_date = today
            if d.streak_days > d.best_streak:
                d.best_streak = d.streak_days
            ns = stage_of(d.streak_days)
            if d.stage == 0:
                if d.streak_days >= 7:
                    d.stage = 1  # 孵化 / 饿死后重新获得
            elif ns > d.stage:
                d.stage = ns     # 进化（只升不降）
        gained = 0
        per, cap = PER[d.stage], CAP[d.stage]
        if per and d.coins_today < cap:
            gained = min(per, cap - d.coins_today)
            d.coins_today += gained
            p = UserProfile.objects.select_for_update().get(user_id=user_id)
            p.coin = (p.coin or 0) + gained
            p.save(update_fields=["coin"])
        d.save()
    return gained


def set_stage_debug(user_id, stage):
    """超管/管理员调试开关：直接设定自己的龙形态（演示/验收用）"""
    today = timezone.localdate()
    with transaction.atomic():
        d, _ = UserDragon.objects.select_for_update().get_or_create(user_id=user_id)
        if stage == 0:
            d.stage = 0
            d.streak_days = 0
            d.last_checkin_date = None
        else:
            d.stage = stage
            if d.streak_days < TH[stage - 1]:
                d.streak_days = TH[stage - 1]
            if d.streak_days > d.best_streak:
                d.best_streak = d.streak_days
            d.last_checkin_date = today
        d.save()


def get_status(user_id):
    """公告卡/导航宠物读取接口数据（只读，饿死仅做展示性推导，真正结算在下次写入）"""
    today = timezone.localdate()
    d = UserDragon.objects.filter(user_id=user_id).first()
    if not d:
        return {"stage": 0, "alive": False, "stage_name": NAMES[0], "size_px": 0,
                "streak": 0, "best_streak": 0, "today_checked": False, "today_ac_count": 0,
                "coins_today": 0, "coins_cap": 0, "coins_per_ac": 0,
                "days_since": None, "starve_in": None,
                "next_stage": NAMES[1], "days_to_next": TH[0]}
    stage, streak = d.stage, d.streak_days
    days_since = (today - d.last_checkin_date).days if d.last_checkin_date else None
    if stage > 0 and days_since is not None and days_since >= STARVE_DAYS:
        stage, streak = 0, 0  # 展示为已饿死
    alive = stage > 0
    today_checked = d.last_checkin_date == today
    coins_today = d.coins_today if d.coins_date == today else 0
    if stage == 0:
        next_stage, days_to_next = NAMES[1], max(0, TH[0] - streak)
    elif stage >= 5:
        next_stage, days_to_next = "", 0
    else:
        next_stage, days_to_next = NAMES[stage + 1], max(0, TH[stage] - streak)
    return {"stage": stage, "alive": alive, "stage_name": NAMES[stage], "size_px": SIZE[stage],
            "streak": streak, "best_streak": d.best_streak,
            "today_checked": today_checked,
            "today_ac_count": d.today_ac_count if d.today_date == today else 0,
            "coins_today": coins_today, "coins_cap": CAP[stage], "coins_per_ac": PER[stage],
            "days_since": days_since,
            "starve_in": max(0, STARVE_DAYS - days_since) if alive and days_since is not None else None,
            "next_stage": next_stage, "days_to_next": days_to_next}

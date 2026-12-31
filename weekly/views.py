# -*- coding: utf-8 -*-
"""学员近 N 天学习周报（只读，仅管理员）。
口径与前端报告模板一致：
  学习时长 = 会话聚类估算（提交间隔 <=20min 归为一段，段时长 = 末次-首次 + 10min 缓冲）
  题目元组 = [题号(displayID), 标题, 当日尝试次数, 是否AC, 最优耗时ms]
数据源 submission（按 user_id 过滤，无 join）+ problem 取标题。
"""
from datetime import timedelta

from django.utils import timezone

from account.decorators import admin_role_required
from account.models import User, UserProfile
from problem.models import Problem
from submission.models import Submission, JudgeStatus
from utils.api import APIView

SESSION_GAP_MIN = 20
SESSION_BUFFER_MIN = 10
MAX_DAYS = 31


def _cluster_minutes(local_times):
    """按提交时间做会话聚类，返回估算学习分钟数。"""
    if not local_times:
        return 0
    ts = sorted(local_times)
    total = 0.0
    seg_start = ts[0]
    prev = ts[0]
    for t in ts[1:]:
        if (t - prev).total_seconds() > SESSION_GAP_MIN * 60:
            total += (prev - seg_start).total_seconds() / 60 + SESSION_BUFFER_MIN
            seg_start = t
        prev = t
    total += (prev - seg_start).total_seconds() / 60 + SESSION_BUFFER_MIN
    return int(round(total))


def build_weekly_report(user, days=7):
    days = max(1, min(int(days or 7), MAX_DAYS))
    now = timezone.localtime()
    start = (now - timedelta(days=days - 1)).replace(
        hour=0, minute=0, second=0, microsecond=0
    )
    rows = list(
        Submission.objects.filter(user_id=user.id, create_time__gte=start)
        .order_by("create_time")
        .values_list("problem_id", "result", "create_time", "statistic_info")
    )
    pmap = {}
    pids = {r[0] for r in rows}
    if pids:
        for p in Problem.objects.filter(id__in=pids):
            pmap[p.id] = (p._id, p.title)

    daily = {}
    for pid, result, ct, si in rows:
        lt = timezone.localtime(ct)
        key = lt.strftime("%m-%d")
        day = daily.setdefault(
            key, {"subs": 0, "ac": 0, "times": [], "probs": {}}
        )
        day["subs"] += 1
        if result == JudgeStatus.ACCEPTED:
            day["ac"] += 1
        day["times"].append(lt)
        pr = day["probs"].setdefault(pid, {"n": 0, "ac": False, "best": None})
        pr["n"] += 1
        if result == JudgeStatus.ACCEPTED:
            pr["ac"] = True
        info = si or {}
        tc = info.get("time_cost") or info.get("time") or 0
        if tc:
            pr["best"] = tc if pr["best"] is None else min(pr["best"], tc)

    out = {}
    for key in sorted(daily.keys(), reverse=True):
        day = daily[key]
        ts = sorted(day["times"])
        probs = []
        for pid, pr in day["probs"].items():
            disp, title = pmap.get(pid, (str(pid), ""))
            probs.append([disp, title, pr["n"], pr["ac"], int(pr["best"] or 0)])
        out[key] = {
            "min": _cluster_minutes(ts),
            "subs": day["subs"],
            "ac": day["ac"],
            "first": ts[0].strftime("%H:%M"),
            "last": ts[-1].strftime("%H:%M"),
            "probs": probs,
        }
    return out


class WeeklyReportAPI(APIView):
    """GET /api/weekly/report?username=xxx&days=7 —— 仅管理员可调用。"""

    @admin_role_required
    def get(self, request):
        username = request.GET.get("username")
        if not username:
            return self.error("缺少 username 参数")
        target = User.objects.filter(username=username).first()
        if not target:
            return self.error("用户不存在")
        try:
            days = int(request.GET.get("days", 7))
        except (TypeError, ValueError):
            days = 7
        report = build_weekly_report(target, days)
        try:
            profile = target.userprofile
        except UserProfile.DoesNotExist:
            profile = None
        return self.success(
            {
                "username": target.username,
                "name": target.username,
                "real_name": getattr(profile, "real_name", "") or "" if profile else "",
                "avatar": getattr(profile, "avatar", "") or "" if profile else "",
                "daily": report,
                "generated_at": timezone.localtime().strftime("%Y-%m-%d %H:%M"),
            }
        )

from datetime import timedelta

from account.decorators import login_required
from django.utils import timezone
from submission.models import JudgeStatus
from utils.api import APIView

from ..models import ProblemList, ProblemListAward, ProblemListDone


def get_user_ac_problem_ids(profile):
    """汇总用户在 ACM 与 OI 状态表里所有已 AC 的题目 id 集合"""
    ac_ids = set()
    for status_map in (profile.acm_problems_status.get("problems", {}),
                       profile.oi_problems_status.get("problems", {})):
        for pid, info in status_map.items():
            try:
                if info.get("status") == JudgeStatus.ACCEPTED:
                    ac_ids.add(int(pid))
            except (ValueError, AttributeError):
                continue
    return ac_ids


def get_user_problem_status(profile, problem_id, rule_type):
    """单题在用户视角的状态（ACM 看 acm 表，OI 看 oi 表），返回 (status, score)"""
    key = str(problem_id)
    if rule_type == "ACM":
        info = profile.acm_problems_status.get("problems", {}).get(key)
        return (info or {}).get("status"), None
    info = profile.oi_problems_status.get("problems", {}).get(key)
    return (info or {}).get("status"), (info or {}).get("score")


def build_stamps(pl_ids, user_id):
    """每个题单的邮票格数据：[{problem_id,_id,done,ac_time}]，按题单内顺序，按用户记账"""
    from ..models import ProblemListItem
    items = ProblemListItem.objects.filter(
        problem_list_id__in=pl_ids, problem__visible=True, problem__contest_id__isnull=True
    ).select_related("problem").order_by("problem_list_id", "order", "id")
    done_map = {}
    for d in ProblemListDone.objects.filter(
            problem_list_id__in=pl_ids, user_id=user_id).values(
            "problem_list_id", "problem_id", "create_time"):
        done_map[(d["problem_list_id"], d["problem_id"])] = d["create_time"]
    stamps = {}
    for it in items:
        dt = done_map.get((it.problem_list_id, it.problem_id))
        stamps.setdefault(it.problem_list_id, []).append({
            "problem_id": it.problem_id,
            "_id": it.problem._id,
            "done": dt is not None,
            "ac_time": dt.isoformat() if dt else None,
        })
    return stamps


class ProblemListsAPI(APIView):
    @login_required
    def get(self, request):
        """题单广场：仅 visible=True 且现存题目数>0 的单"""
        qs = ProblemList.objects.select_related("created_by").filter(visible=True)
        keyword = request.GET.get("keyword")
        if keyword:
            qs = qs.filter(title__icontains=keyword)
        qs = qs.order_by("-sort_order", "id")

        try:
            limit = int(request.GET.get("limit", "50"))
        except ValueError:
            limit = 50
        limit = min(max(limit, 1), 100)
        try:
            offset = max(int(request.GET.get("offset", "0")), 0)
        except ValueError:
            offset = 0

        lists = list(qs)
        list_ids = [pl.id for pl in lists]

        # 题单进度独立记账：只认进单后的 AC（problem_list_done），不受题库历史提交影响
        stamp_map = build_stamps(list_ids, request.user.id)

        per = {}
        for lid, sl in stamp_map.items():
            per[lid] = [len(sl), sum(1 for s in sl if s["done"])]

        items = []
        for pl in lists:
            total, done = per.get(pl.id, (0, 0))
            if total == 0:
                continue
            liked_by = pl.liked_by or []
            items.append({
                "id": pl.id,
                "title": pl.title,
                "author": pl.created_by.username,
                "like_count": len(liked_by),
                "liked_by_me": request.user.id in liked_by,
                "problem_count": total,
                "my_ac_count": done,
                "stamps": stamp_map.get(pl.id, []),
            })
        total = len(items)
        return self.success({"total": total, "items": items[offset:offset + limit]})


class ProblemListDetailAPI(APIView):
    @login_required
    def get(self, request):
        list_id = request.GET.get("id")
        if not list_id:
            return self.error("Parameter error, id is required")
        try:
            pl = ProblemList.objects.select_related("created_by").get(id=list_id, visible=True)
        except (ProblemList.DoesNotExist, ValueError):
            return self.error("Problem list does not exist")

        items = pl.items.select_related("problem").filter(
            problem__visible=True, problem__contest_id__isnull=True).order_by("order", "id")
        profile = request.user.userprofile
        # 题单进度独立记账：只认进单后的 AC
        done_ids = set(ProblemListDone.objects.filter(
            problem_list=pl, user=request.user).values_list("problem_id", flat=True))
        my_stamps = build_stamps([pl.id], request.user.id).get(pl.id, [])

        problems = []
        pids = []
        for item in items:
            p = item.problem
            status, score = get_user_problem_status(profile, p.id, p.rule_type)
            pids.append(p.id)
            problems.append({
                "problem_id": p.id,
                "_id": p._id,
                "title": p.title,
                "difficulty": p.difficulty or None,
                "tags": [t.name for t in p.tags.all()],
                "order": item.order,
                "my_status": status,
                "my_score": score,
                "is_ac": p.id in done_ids,
            })

        cleared = bool(pids) and all(pid in done_ids for pid in pids)
        award = ProblemListAward.objects.filter(problem_list=pl, user=request.user).first()
        just_awarded = bool(award and award.award_time > timezone.now() - timedelta(minutes=5))
        liked_by = pl.liked_by or []
        return self.success({
            "id": pl.id,
            "title": pl.title,
            "description": pl.description,
            "author": pl.created_by.username,
            "like_count": len(liked_by),
            "liked_by_me": request.user.id in liked_by,
            "problem_count": len(problems),
            "my_ac_count": sum(1 for pid in pids if pid in done_ids),
            "problems": problems,
            "cleared": cleared,
            "awarded": bool(award),
            "just_awarded": just_awarded,
            "stamps": my_stamps,
        })


class ProblemListLikeAPI(APIView):
    @login_required
    def post(self, request):
        list_id = request.data.get("id")
        if not list_id:
            return self.error("Parameter error, id is required")
        try:
            pl = ProblemList.objects.get(id=list_id, visible=True)
        except (ProblemList.DoesNotExist, ValueError):
            return self.error("Problem list does not exist")
        uid = request.user.id
        liked_by = list(pl.liked_by or [])
        if uid in liked_by:
            liked_by.remove(uid)
            liked = False
        else:
            liked_by.append(uid)
            liked = True
        pl.liked_by = liked_by
        pl.save(update_fields=["liked_by"])
        return self.success({"liked": liked, "like_count": len(liked_by)})

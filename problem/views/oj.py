import random
import os
import json
from django.conf import settings
from django.db import transaction
from submission.models import Submission, JudgeStatus
from account.models import UserProfile
from django.db.models import Q, Count
from utils.api import APIView
from account.decorators import check_contest_permission, super_admin_required
from options.models import SysOptions
from ..models import ProblemTag, Problem, ProblemRuleType
from ..serializers import ProblemSerializer, TagSerializer, ProblemSafeSerializer
from contest.models import ContestRuleType

PROBLEM_TAG_ORDER_OPTION_KEY = "problem_tag_order"


def _get_problem_tag_order():
    """读取超管保存的标签展示顺序（ProblemTag.id 列表）；未设置或数据异常时返回空列表。"""
    value = SysOptions.objects.filter(key=PROBLEM_TAG_ORDER_OPTION_KEY).values_list("value", flat=True).first()
    if not isinstance(value, list):
        return []
    return [x for x in value if isinstance(x, int) and not isinstance(x, bool) and x > 0]


class ProblemTagAPI(APIView):
    def get(self, request):
        qs = ProblemTag.objects
        keyword = request.GET.get("keyword")
        if keyword:
            qs = ProblemTag.objects.filter(name__icontains=keyword)
        tags = list(qs.annotate(problem_count=Count("problem")).filter(problem_count__gt=0))
        order = _get_problem_tag_order()
        pos = {tag_id: index for index, tag_id in enumerate(order)}
        # 已排序的标签按保存顺序排前；未出现在顺序里的标签按 id 升序排在后面，保证结果稳定
        tags.sort(key=lambda tag: (0, pos[tag.id]) if tag.id in pos else (1, tag.id))
        return self.success(TagSerializer(tags, many=True).data)


class ProblemTagOrderAPI(APIView):
    @super_admin_required
    def put(self, request):
        """保存问题页标签的展示顺序（仅超管）：ids 为按期望展示顺序排列的标签 id 列表。"""
        ids = request.data.get("ids")
        if not isinstance(ids, list) or any(not isinstance(x, int) or isinstance(x, bool) or x <= 0 for x in ids):
            return self.error("Parameter error, ids must be a list of positive integers")
        if len(set(ids)) != len(ids):
            return self.error("Parameter error, ids contains duplicates")
        if len(ids) > 0:
            existing_ids = set(ProblemTag.objects.filter(id__in=ids).values_list("id", flat=True))
            if existing_ids != set(ids):
                return self.error("Parameter error, ids contains unknown tag ids")
        SysOptions.objects.update_or_create(key=PROBLEM_TAG_ORDER_OPTION_KEY, defaults={"value": ids})
        return self.success()


class PickOneAPI(APIView):
    def get(self, request):
        problems = Problem.objects.filter(contest_id__isnull=True, visible=True)
        count = problems.count()
        if count == 0:
            return self.error("No problem to pick")
        return self.success(problems[random.randint(0, count - 1)]._id)


class ProblemAPI(APIView):
    @staticmethod
    def _add_problem_status(request, queryset_values):
        if request.user.is_authenticated:
            profile = request.user.userprofile
            acm_problems_status = profile.acm_problems_status.get("problems", {})
            oi_problems_status = profile.oi_problems_status.get("problems", {})
            # paginate data
            results = queryset_values.get("results")
            if results is not None:
                problems = results
            else:
                problems = [queryset_values, ]
            for problem in problems:
                if problem["rule_type"] == ProblemRuleType.ACM:
                    problem["my_status"] = acm_problems_status.get(str(problem["id"]), {}).get("status")
                else:
                    problem["my_status"] = oi_problems_status.get(str(problem["id"]), {}).get("status")

    def get(self, request):
        # 问题详情页
        problem_id = request.GET.get("problem_id")
        if problem_id:
            try:
                problem = Problem.objects.select_related("created_by") \
                    .get(_id=problem_id, contest_id__isnull=True, visible=True)
                problem_data = ProblemSerializer(problem).data
                self._add_problem_status(request, problem_data)
                return self.success(problem_data)
            except Problem.DoesNotExist:
                return self.error("Problem does not exist")

        limit = request.GET.get("limit")
        if not limit:
            return self.error("Limit is needed")
        if not request.user.is_authenticated:
            return self.error("请先登录后再查看题目列表")

        problems = Problem.objects.select_related("created_by").filter(contest_id__isnull=True, visible=True)
        # 按照标签筛选
        tag_text = request.GET.get("tag")
        if tag_text:
            problems = problems.filter(tags__name=tag_text)

        # 搜索的情况
        keyword = request.GET.get("keyword", "").strip()
        if keyword:
            problems = problems.filter(Q(title__icontains=keyword) | Q(_id__icontains=keyword))

        # 难度筛选
        difficulty = request.GET.get("difficulty")
        if difficulty:
            problems = problems.filter(difficulty=difficulty)
        # 根据profile 为做过的题目添加标记
        data = self.paginate_data(request, problems, ProblemSerializer)
        self._add_problem_status(request, data)
        return self.success(data)


class ContestProblemAPI(APIView):
    def _add_problem_status(self, request, queryset_values):
        if request.user.is_authenticated:
            profile = request.user.userprofile
            if self.contest.rule_type == ContestRuleType.ACM:
                problems_status = profile.acm_problems_status.get("contest_problems", {})
            else:
                problems_status = profile.oi_problems_status.get("contest_problems", {})
            for problem in queryset_values:
                problem["my_status"] = problems_status.get(str(problem["id"]), {}).get("status")

    @check_contest_permission(check_type="problems")
    def get(self, request):
        problem_id = request.GET.get("problem_id")
        if problem_id:
            try:
                problem = Problem.objects.select_related("created_by").get(_id=problem_id,
                                                                           contest=self.contest,
                                                                           visible=True)
            except Problem.DoesNotExist:
                return self.error("Problem does not exist.")
            if self.contest.problem_details_permission(request.user):
                problem_data = ProblemSerializer(problem).data
                self._add_problem_status(request, [problem_data, ])
            else:
                problem_data = ProblemSafeSerializer(problem).data
            return self.success(problem_data)

        contest_problems = Problem.objects.select_related("created_by").filter(contest=self.contest, visible=True)
        if self.contest.problem_details_permission(request.user):
            data = ProblemSerializer(contest_problems, many=True).data
            self._add_problem_status(request, data)
        else:
            data = ProblemSafeSerializer(contest_problems, many=True).data
        return self.success(data)


class CoinBalanceAPI(APIView):
    def get(self, request):
        if not request.user.is_authenticated:
            return self.success({"coin": 0})
        return self.success({"coin": getattr(request.user.userprofile, "coin", 0) or 0})


class RevealTestCaseAPI(APIView):
    def post(self, request):
        if not request.user.is_authenticated:
            return self.error("请先登录")
        sid = request.data.get("submission_id")
        sub = Submission.objects.filter(id=sid).first()
        if not sub:
            return self.error("提交不存在")
        if sub.user_id != request.user.id and not request.user.is_super_admin():
            return self.error("无权查看该提交")
        if sub.contest_id is not None:
            return self.error("比赛中不能使用金币查看测试样例")
        if sub.result == JudgeStatus.ACCEPTED:
            return self.error("该提交已通过，无需查看")
        if sub.result in (JudgeStatus.PENDING, JudgeStatus.JUDGING):
            return self.error("判题中，请稍后再试")
        profile = request.user.userprofile
        if (getattr(profile, "coin", 0) or 0) < 10:
            return self.error("金币不足（每次查看需要10金币）")
        data = sub.info.get("data") if isinstance(sub.info, dict) else None
        if not data:
            return self.error("暂无测试点信息")
        failing = next((c for c in data if c.get("result") != 0), None)
        if not failing:
            return self.error("未找到错误测试点")
        idx = str(failing.get("test_case"))
        tc_dir = os.path.join(settings.TEST_CASE_DIR, sub.problem.test_case_id)
        try:
            tcinfo = json.load(open(os.path.join(tc_dir, "info"), encoding="utf-8"))
        except Exception:
            return self.error("测试点数据不可用")
        case = tcinfo.get("test_cases", {}).get(idx)
        if not case:
            return self.error("测试点数据不可用")

        def _read(name):
            if not name:
                return None
            try:
                with open(os.path.join(tc_dir, name), "rb") as fp:
                    raw = fp.read(4096)
                return raw.decode("utf-8", "replace")
            except Exception:
                return None

        inp = _read(case.get("input_name"))
        exp = _read(case.get("output_name"))
        with transaction.atomic():
            p = UserProfile.objects.select_for_update().get(user_id=request.user.id)
            if (getattr(p, "coin", 0) or 0) < 10:
                return self.error("金币不足")
            p.coin = p.coin - 10
            p.save(update_fields=["coin"])
        return self.success({"test_case": idx, "input": inp, "expected_output": exp, "coin": UserProfile.objects.get(user_id=request.user.id).coin})


class ThemeChargeAPI(APIView):
    def post(self, request):
        if not request.user.is_authenticated:
            return self.error("请先登录")
        from django.core.cache import cache
        key = "theme_charge:%s" % request.user.id
        if cache.get(key):
            return self.success({"coin": getattr(request.user.userprofile, "coin", 0) or 0, "charged": False})
        with transaction.atomic():
            p = UserProfile.objects.select_for_update().get(user_id=request.user.id)
            if (getattr(p, "coin", 0) or 0) < 1:
                return self.error("金币不足")
            p.coin = p.coin - 1
            p.save(update_fields=["coin"])
        cache.set(key, 1, 600)
        return self.success({"coin": UserProfile.objects.get(user_id=request.user.id).coin, "charged": True})

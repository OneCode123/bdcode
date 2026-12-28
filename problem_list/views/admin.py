from account.decorators import ensure_created_by, problem_list_permission_required
from account.models import ProblemListPermission
from problem.models import Problem
from utils.api import APIView, validate_serializer

from ..models import ProblemList, ProblemListItem
from ..serializers import (AddProblemListItemsSerializer, CreateProblemListSerializer,
                           EditProblemListSerializer, OrderProblemListsSerializer,
                           ReorderProblemListItemsSerializer)


def _can_mgmt_all(user):
    return user.is_super_admin() or user.problem_list_permission == ProblemListPermission.ALL


def _get_list_or_none(list_id):
    try:
        return ProblemList.objects.get(id=list_id)
    except (ProblemList.DoesNotExist, ValueError, TypeError):
        return None


class ProblemListAPI(APIView):
    @problem_list_permission_required
    def get(self, request):
        """管理端列表：含隐藏单；Own 档只见自建"""
        qs = ProblemList.objects.select_related("created_by")
        if not _can_mgmt_all(request.user):
            qs = qs.filter(created_by=request.user)
        keyword = request.GET.get("keyword")
        if keyword:
            qs = qs.filter(title__icontains=keyword)
        list_id = request.GET.get("id")
        if list_id:
            qs = qs.filter(id=list_id)
        qs = qs.order_by("-sort_order", "id")

        ids = [pl.id for pl in qs]
        counts = {}
        for row in ProblemListItem.objects.filter(
                problem_list_id__in=ids, problem__visible=True,
                problem__contest_id__isnull=True).values("problem_list_id"):
            counts[row["problem_list_id"]] = counts.get(row["problem_list_id"], 0) + 1

        data = []
        for pl in qs:
            row = {
                "id": pl.id,
                "title": pl.title,
                "description": pl.description,
                "author": pl.created_by.username,
                "visible": pl.visible,
                "sort_order": pl.sort_order,
                "like_count": len(pl.liked_by or []),
                "problem_count": counts.get(pl.id, 0),
                "create_time": pl.create_time.strftime("%Y-%m-%d %H:%M") if pl.create_time else None,
            }
            if list_id:
                # 管理端查看单个题单时，返回全部引用题目（含隐藏题，便于管理）
                row["problems"] = [{
                    "problem_id": it.problem_id,
                    "_id": it.problem._id,
                    "title": it.problem.title,
                    "order": it.order,
                } for it in pl.items.select_related("problem").order_by("order", "id")]
            data.append(row)
        return self.success({"total": len(data), "items": data})

    @validate_serializer(CreateProblemListSerializer)
    @problem_list_permission_required
    def post(self, request):
        data = request.data
        pl = ProblemList.objects.create(
            title=data["title"].strip(),
            description=data.get("description"),
            visible=data.get("visible", True),
            created_by=request.user,
        )
        added, not_found = self._append_problems(pl, data.get("problem_ids") or [])
        return self.success({"id": pl.id, "added": added, "not_found": not_found})

    @validate_serializer(EditProblemListSerializer)
    @problem_list_permission_required
    def put(self, request):
        data = request.data
        pl = _get_list_or_none(data["id"])
        if not pl:
            return self.error("Problem list does not exist")
        ensure_created_by(pl, request.user)
        pl.title = data["title"].strip()
        pl.description = data.get("description")
        pl.visible = data["visible"]
        pl.save(update_fields=["title", "description", "visible", "update_time"])
        return self.success()

    @problem_list_permission_required
    def delete(self, request):
        pl = _get_list_or_none(request.GET.get("id"))
        if not pl:
            return self.error("Problem list does not exist")
        ensure_created_by(pl, request.user)
        pl.delete()
        return self.success()

    @staticmethod
    def _append_problems(pl, problem_ids):
        """只加题库中可见的公开题；输入同时兼容内部ID与展示ID(_id)；
        返回 (新增数, 未找到的输入ID列表)"""
        existing = set(pl.items.values_list("problem_id", flat=True))
        qs = Problem.objects.filter(visible=True, contest_id__isnull=True)
        matched = set(qs.filter(id__in=problem_ids).values_list("id", flat=True))
        matched.update(qs.filter(_id__in=[str(x) for x in problem_ids]).values_list("id", flat=True))
        max_order = max([it.order for it in pl.items.all()], default=0)
        added = 0
        for pid in sorted(matched):
            if pid in existing:
                continue
            max_order += 1
            ProblemListItem.objects.create(problem_list=pl, problem_id=pid, order=max_order)
            added += 1
        found_raw = {str(pid) for pid in matched} | \
                    {str(x) for x in qs.filter(id__in=matched).values_list("_id", flat=True)}
        not_found = [x for x in problem_ids if str(x) not in found_raw]
        return added, not_found


class ProblemListOrderAPI(APIView):
    @validate_serializer(OrderProblemListsSerializer)
    @problem_list_permission_required
    def put(self, request):
        """题单整体排序：ids 按期望展示顺序传入；Own 档只能排自己的单"""
        ids = request.data["ids"]
        lists = {pl.id: pl for pl in ProblemList.objects.filter(id__in=ids)}
        n = len(ids)
        updated = 0
        for idx, lid in enumerate(ids):
            pl = lists.get(lid)
            if not pl:
                continue
            if not _can_mgmt_all(request.user) and pl.created_by_id != request.user.id:
                continue
            pl.sort_order = n - idx
            pl.save(update_fields=["sort_order"])
            updated += 1
        return self.success({"updated": updated})


class ProblemListItemsAPI(APIView):
    @validate_serializer(AddProblemListItemsSerializer)
    @problem_list_permission_required
    def post(self, request):
        data = request.data
        pl = _get_list_or_none(data["list_id"])
        if not pl:
            return self.error("Problem list does not exist")
        ensure_created_by(pl, request.user)
        added, not_found = ProblemListAPI._append_problems(pl, data["problem_ids"])
        return self.success({"added": added, "not_found": not_found})

    @validate_serializer(ReorderProblemListItemsSerializer)
    @problem_list_permission_required
    def put(self, request):
        data = request.data
        pl = _get_list_or_none(data["list_id"])
        if not pl:
            return self.error("Problem list does not exist")
        ensure_created_by(pl, request.user)
        existing = {it.problem_id: it for it in pl.items.all()}
        for entry in data["items"]:
            try:
                pid, order = int(entry["problem_id"]), int(entry["order"])
            except (KeyError, TypeError, ValueError):
                return self.error("items must be [{problem_id, order}]")
            item = existing.get(pid)
            if not item:
                return self.error(f"problem {pid} is not in this list")
            item.order = order
            item.save(update_fields=["order"])
        return self.success()

    @problem_list_permission_required
    def delete(self, request):
        pl = _get_list_or_none(request.GET.get("list_id"))
        if not pl:
            return self.error("Problem list does not exist")
        ensure_created_by(pl, request.user)
        pid = request.GET.get("problem_id")
        # 只删引用行，绝不动题库
        deleted, _ = ProblemListItem.objects.filter(problem_list=pl, problem_id=pid).delete()
        return self.success({"deleted": deleted})

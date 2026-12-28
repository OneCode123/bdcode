from utils.api import APIView

from announcement.models import Announcement
from announcement.serializers import AnnouncementSerializer
from options.models import SysOptions


def get_announcement_order():
    try:
        row = SysOptions.objects.filter(key="announcement_order").first()
        order = row.value if row and isinstance(row.value, list) else []
    except Exception:
        order = []
    return order


def sort_announcements(queryset):
    """按超管在首页设定的便签顺序排序；不在顺序表里的按创建时间倒序排后面"""
    items = list(queryset.order_by("-create_time"))
    order = [int(x) for x in get_announcement_order() if str(x).lstrip("-").isdigit()]
    idx = {aid: i for i, aid in enumerate(order)}
    pos = {a.id: i for i, a in enumerate(items)}
    return sorted(items, key=lambda a: (0, idx[a.id]) if a.id in idx else (1, pos[a.id]))


def assign_colors(items):
    """给每条公告永久绑定一个不重复的色号（存 options），新增公告自动取最小空闲号"""
    try:
        row = SysOptions.objects.filter(key="announcement_colors").first()
        color_map = row.value if row and isinstance(row.value, dict) else {}
    except Exception:
        color_map = {}
    changed = False
    used = set(color_map.values())
    for a in items:
        key = str(a.id)
        if key not in color_map:
            idx = 0
            while idx in used:
                idx += 1
            color_map[key] = idx
            used.add(idx)
            changed = True
    if changed:
        SysOptions.objects.update_or_create(key="announcement_colors", defaults={"value": color_map})
    return color_map


class AnnouncementAPI(APIView):
    def get(self, request):
        ordered = sort_announcements(Announcement.objects.filter(visible=True))
        color_map = assign_colors(ordered)
        try:
            limit = int(request.GET.get("limit", "10"))
        except ValueError:
            limit = 10
        limit = 10 if (limit < 0 or limit > 250) else limit
        try:
            offset = max(int(request.GET.get("offset", "0")), 0)
        except ValueError:
            offset = 0
        results = [dict(r) for r in AnnouncementSerializer(ordered[offset:offset + limit], many=True).data]
        for r in results:
            r["color"] = color_map.get(str(r["id"]), 0)
        resp = self.success({"results": results, "total": len(ordered)})
        resp["Cache-Control"] = "no-store"
        return resp

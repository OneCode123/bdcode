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


class AnnouncementAPI(APIView):
    def get(self, request):
        ordered = sort_announcements(Announcement.objects.filter(visible=True))
        try:
            limit = int(request.GET.get("limit", "10"))
        except ValueError:
            limit = 10
        limit = 10 if (limit < 0 or limit > 250) else limit
        try:
            offset = max(int(request.GET.get("offset", "0")), 0)
        except ValueError:
            offset = 0
        resp = self.success({
            "results": AnnouncementSerializer(ordered[offset:offset + limit], many=True).data,
            "total": len(ordered),
        })
        resp["Cache-Control"] = "no-store"
        return resp

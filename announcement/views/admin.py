from account.decorators import super_admin_required, admin_role_required
from options.models import SysOptions
from utils.api import APIView, validate_serializer

from announcement.models import Announcement
from announcement.serializers import (AnnouncementSerializer, CreateAnnouncementSerializer,
                                      EditAnnouncementSerializer)


class OwnAnnouncementAPI(APIView):
    """
    普通管理员公告管理：仅能查看/发布/删除自己创建的公告
    """
    @admin_role_required
    def get(self, request):
        ann = Announcement.objects.filter(created_by=request.user).order_by("-create_time")
        return self.success(self.paginate_data(request, ann, AnnouncementSerializer))

    @validate_serializer(CreateAnnouncementSerializer)
    @admin_role_required
    def post(self, request):
        data = request.data
        announcement = Announcement.objects.create(title=data["title"],
                                                   content=data["content"],
                                                   created_by=request.user,
                                                   visible=data["visible"])
        return self.success(AnnouncementSerializer(announcement).data)

    @validate_serializer(EditAnnouncementSerializer)
    @admin_role_required
    def put(self, request):
        """编辑自己的公告（标题/内容/可见性）"""
        data = request.data
        try:
            announcement = Announcement.objects.get(id=data["id"], created_by=request.user)
        except Announcement.DoesNotExist:
            return self.error("公告不存在或不属于你")
        announcement.title = data["title"]
        announcement.content = data["content"]
        announcement.visible = data["visible"]
        announcement.save()
        return self.success(AnnouncementSerializer(announcement).data)

    @admin_role_required
    def delete(self, request):
        ann_id = request.GET.get("id")
        if not ann_id:
            return self.error("Parameter error, id is required")
        deleted = Announcement.objects.filter(id=ann_id, created_by=request.user).delete()
        if not deleted[0]:
            return self.error("公告不存在或不属于你")
        return self.success()


class AnnouncementOrderAPI(APIView):
    @super_admin_required
    def put(self, request):
        """首页公告便签排序：ids 为期望展示顺序的公告 id 列表"""
        ids = request.data.get("ids")
        if not isinstance(ids, list) or not all(isinstance(x, int) for x in ids):
            return self.error("Parameter error, ids is required")
        SysOptions.objects.update_or_create(key="announcement_order", defaults={"value": ids})
        return self.success()


class AnnouncementAdminAPI(APIView):
    @validate_serializer(CreateAnnouncementSerializer)
    @super_admin_required
    def post(self, request):
        """
        publish announcement
        """
        data = request.data
        announcement = Announcement.objects.create(title=data["title"],
                                                   content=data["content"],
                                                   created_by=request.user,
                                                   visible=data["visible"])
        return self.success(AnnouncementSerializer(announcement).data)

    @validate_serializer(EditAnnouncementSerializer)
    @super_admin_required
    def put(self, request):
        """
        edit announcement
        """
        data = request.data
        try:
            announcement = Announcement.objects.get(id=data.pop("id"))
        except Announcement.DoesNotExist:
            return self.error("Announcement does not exist")

        for k, v in data.items():
            setattr(announcement, k, v)
        announcement.save()

        return self.success(AnnouncementSerializer(announcement).data)

    @super_admin_required
    def get(self, request):
        """
        get announcement list / get one announcement
        """
        announcement_id = request.GET.get("id")
        if announcement_id:
            try:
                announcement = Announcement.objects.get(id=announcement_id)
                return self.success(AnnouncementSerializer(announcement).data)
            except Announcement.DoesNotExist:
                return self.error("Announcement does not exist")
        announcement = Announcement.objects.all().order_by("-create_time")
        if request.GET.get("visible") == "true":
            announcement = announcement.filter(visible=True)
        return self.success(self.paginate_data(request, announcement, AnnouncementSerializer))

    @super_admin_required
    def delete(self, request):
        if request.GET.get("id"):
            Announcement.objects.filter(id=request.GET["id"]).delete()
        return self.success()

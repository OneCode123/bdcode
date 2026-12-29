from django.conf.urls import url

from ..views.admin import AnnouncementAdminAPI, AnnouncementOrderAPI, OwnAnnouncementAPI

urlpatterns = [
    url(r"^announcement/?$", AnnouncementAdminAPI.as_view(), name="announcement_admin_api"),
    url(r"^announcement/own/?$", OwnAnnouncementAPI.as_view(), name="own_announcement_api"),
    url(r"^announcement/order/?$", AnnouncementOrderAPI.as_view(), name="announcement_order_api"),
]

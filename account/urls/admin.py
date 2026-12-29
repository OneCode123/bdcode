from django.conf.urls import url

from ..views.admin import AdminAdjustCoinAPI, UserAdminAPI, GenerateUserAPI, UserApprovalAPI, UserSingleCreateAPI

urlpatterns = [
    url(r"^coin/?$", AdminAdjustCoinAPI.as_view(), name="admin_adjust_coin_api"),
    url(r"^user/?$", UserAdminAPI.as_view(), name="user_admin_api"),
    url(r"^user/approval/?$", UserApprovalAPI.as_view(), name="user_approval_api"),
    url(r"^user/single/?$", UserSingleCreateAPI.as_view(), name="user_single_create_api"),
    url(r"^generate_user/?$", GenerateUserAPI.as_view(), name="generate_user_api"),
]

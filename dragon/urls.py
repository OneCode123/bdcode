from django.conf.urls import url

from ..views import DragonStatusAPI

urlpatterns = [
    url(r"^dragon/?$", DragonStatusAPI.as_view(), name="dragon_status_api"),
]

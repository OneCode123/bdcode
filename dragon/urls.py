from django.conf.urls import url

from .views import DragonStatusAPI, DragonSetAPI

urlpatterns = [
    url(r"^dragon/set/?$", DragonSetAPI.as_view(), name="dragon_set_api"),
    url(r"^dragon/?$", DragonStatusAPI.as_view(), name="dragon_status_api"),
]

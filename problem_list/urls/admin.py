from django.conf.urls import url

from ..views.admin import ProblemListAPI, ProblemListItemsAPI

urlpatterns = [
    url(r"^problem_list/?$", ProblemListAPI.as_view(), name="admin_problem_list_api"),
    url(r"^problem_list/items/?$", ProblemListItemsAPI.as_view(), name="admin_problem_list_items_api"),
]

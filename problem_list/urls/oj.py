from django.conf.urls import url

from ..views.oj import ProblemListDetailAPI, ProblemListLikeAPI, ProblemListsAPI

urlpatterns = [
    url(r"^problem_lists/?$", ProblemListsAPI.as_view(), name="problem_lists_api"),
    url(r"^problem_list/?$", ProblemListDetailAPI.as_view(), name="problem_list_detail_api"),
    url(r"^problem_list/like/?$", ProblemListLikeAPI.as_view(), name="problem_list_like_api"),
]

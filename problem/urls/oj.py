from django.conf.urls import url

from ..views.oj import ProblemTagAPI, ProblemTagOrderAPI, ProblemAPI, ContestProblemAPI, PickOneAPI, CoinBalanceAPI, RevealTestCaseAPI, ThemeChargeAPI

urlpatterns = [
    url(r"^problem/tags/?$", ProblemTagAPI.as_view(), name="problem_tag_list_api"),
    url(r"^problem/tags/order/?$", ProblemTagOrderAPI.as_view(), name="problem_tag_order_api"),
    url(r"^problem/?$", ProblemAPI.as_view(), name="problem_api"),
    url(r"^pickone/?$", PickOneAPI.as_view(), name="pick_one_api"),
    url(r"^contest/problem/?$", ContestProblemAPI.as_view(), name="contest_problem_api"),
    url(r"^coin/?$", CoinBalanceAPI.as_view(), name="coin_api"),
    url(r"^reveal_testcase/?$", RevealTestCaseAPI.as_view(), name="reveal_testcase_api"),
    url(r"^theme/charge/?$", ThemeChargeAPI.as_view(), name="theme_charge_api"),
]

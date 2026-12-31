from django.conf.urls import url

from .views import WeeklyReportAPI

urlpatterns = [
    url(r"^weekly/report/?$", WeeklyReportAPI.as_view(), name="weekly_report_api"),
]

from django.urls import path
from . import views

urlpatterns = [
    path("health/", views.health_check, name="health-check"),
    path("analyze/", views.analyze_request, name="analyze-request"),
]
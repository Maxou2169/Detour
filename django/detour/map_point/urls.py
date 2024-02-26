# map_point/urls.py
from django.urls import path
from . import views

urlpatterns = [
    path("", views.index, name="index"),
    path("request", views.get_points_in_circle, name="request")
]

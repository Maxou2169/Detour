# search_points/urls.py
from django.urls import path
from . import views

urlpatterns = [
    path("", views.get_points_mapping, name="index"),

]

# search_points/urls.py
from django.urls import path
from . import views

urlpatterns = [
    path("", views.search, name="index"),
    path("circle/", views.search, name="search_circle"),
    path("polygon/", views.search, name="search_polygon"),
]

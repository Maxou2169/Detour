# routes/urls.py
from django.urls import path
from . import views

urlpatterns = [
    path("", views.get_itinerary_bounding_box, name=""),
    path("itinerary_bounding_box", views.get_itinerary_bounding_box, name="get_itinerary_bounding_box"),
    #path("request", views.get_points_in_circle, name="request")
]

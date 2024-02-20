# routes/urls.py
from django.urls import path
from . import views

urlpatterns = [
    path("", views.index, name="index"),
    path("itinerary", views.get_itinerary_index, name="get_itinerary_index"),
    path("itinerary_bounding_box", views.get_itinerary_bounding_box, name="get_itinerary_bounding_box")
]

from django.urls import path
from .views import proxy_view, get_coordinates_of_address

urlpatterns = [
    path('proxy', proxy_view, name='proxy'),
    path('get_coordinates_of_address', get_coordinates_of_address, name='get_coordinates_of_address')
]

from django.shortcuts import render
from django.http import HttpResponse
from .models import *
from django.contrib.gis.geos import Point

def index(request):
    return render(request, "map_point/index.html", {})
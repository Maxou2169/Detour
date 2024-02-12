from django.shortcuts import render
from django.http import HttpResponse
from .models import *


def index(request):
    return HttpResponse("Hello, world. You're at the map_point index.")
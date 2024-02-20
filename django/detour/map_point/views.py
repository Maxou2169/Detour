from django.shortcuts import render
from django.http import HttpResponse, JsonResponse, HttpRequest, HttpResponseBadRequest
from .models import *
from django.contrib.gis.geos import Point

def index(request):
    return render(request, "map_point/index.html", {})

def get_points_in_circle(request: HttpRequest):
    if request.method != "GET":
        return JsonResponse({"error": "Méthode de requête non autorisée"}, status=405)
    
    latitude = request.GET.get("latitude")
    longitude = request.GET.get("longitude")
    radius = request.GET.get("radius")

    if latitude is None or longitude is None or radius is None:
        return JsonResponse({"error": "Paramètres manquants"}, status=400)
    
    latitude = float(latitude)
    longitude = float(longitude)
    radius = float(radius)
    res =DataPoint.objects(location__coordinates__geo_within_center=[(latitude, longitude), radius])
    serialized_data = []
    for data_point in res:
        data_point_dict = data_point.to_mongo().to_dict()
        data_point_dict["_id"] = str(data_point_dict["_id"])
        serialized_data.append(data_point_dict)
    ma_variable_a_retourner = {"results": serialized_data}
    return JsonResponse(ma_variable_a_retourner)
    
   
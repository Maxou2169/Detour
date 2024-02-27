from django.shortcuts import render
from django.http import HttpResponse, HttpRequest, JsonResponse

from typing import TypedDict
import os
import geojson

from routingpy import ORS
from routingpy.direction import Directions
from routingpy.exceptions import RouterApiError
#from geojson import Feature, FeatureCollection, LineString, Polygon

from detour.models import *
import rdp

import shapely
import shapely.geometry

class Itinerary(TypedDict):
    waypoints : list[list[float]]
    duration : int
    distance : int

def _get_itinerary(waypoints: list[list[float]]) -> Itinerary:
    router_client = ORS(api_key=os.environ.get('ORS_API_KEY'))
    route = router_client.directions(
        profile="driving-car",
        locations=waypoints
    )

    if isinstance(route, Directions):
        route = route[0]

    # Extraire les coordonnées du tracé de l'itinéraire
    route_geometry = route.geometry

    return {"waypoints": route_geometry, "distance": route.distance, "duration": route.duration}



def _get_points_arround_itinerary(itinerary : Itinerary, radius : int) -> list[DataPoint]:
    '''
        Returns a list of points that are within the bounding box of the itinerary
        and are at most radius meters away from the route
    '''
    points_itinerary = rdp.rdp(itinerary['waypoints'], epsilon=0.0001, algo="iter")
    for point in points_itinerary:
        DataPoint.objects()
    pass

def index(request) -> HttpResponse:
    '''
        Shows a form and a map
    '''
    return render(request, 'routing/index.html')

def get_itinerary_index(request : HttpRequest) -> HttpResponse:
    '''
        The request takes a JSON document with all the points we need to go through
        {points: [[long, lat], [long, lat], ...]}

        Returns a GeoJSON document with the route as Feature "itinerary"
        Duration is in seconds and distance in meters
    '''
    if request.method != 'GET':
        return JsonResponse({'error': 'Invalid request method, try using GET'}, status=405)
    # This quite clever line from SO checks if all the keys are in the request
    if not all([attribute in request.GET for attribute in ['start_lat', 'start_long', 'end_lat', 'end_long']]):
        return JsonResponse({'error': 'Invalid request, missing start or end'}, status=400)
    
    try:
        itinerary = _get_itinerary([[float(request.GET['start_long']), float(request.GET['start_lat'])], [float(request.GET['end_long']), float(request.GET['end_lat'])]])
    except RouterApiError:
        return JsonResponse({'error': 'Invalid request, could not get directions, maybe check the coordinates'}, status=500)

    return JsonResponse(dict(geojson.LineString(coordinates=itinerary['waypoints'])), safe=False)

def get_itinerary_bounding_box(request: HttpRequest) -> HttpResponse:
    '''
        Returns a Leaflet-GeoJSON document with the route as Feature "itinerary",
        and the bounding polygon as "bounding"
    '''
    if request.method != 'GET':
        return JsonResponse({'error': 'Invalid request method, try using GET'}, status=405)

    # Vérifier si toutes les clés nécessaires sont présentes dans la requête
    if not all([attribute in request.GET for attribute in ['start_lat', 'start_long', 'end_lat', 'end_long', 'rad']]):
        return JsonResponse({'error': 'Invalid request, missing start or end'}, status=400)

    try:
        # Obtenir l'itinéraire
        itinerary = _get_itinerary([
            [float(request.GET['start_long']), float(request.GET['start_lat'])],
            [float(request.GET['end_long']), float(request.GET['end_lat'])]
        ])

    except:
        return JsonResponse({'error': 'Invalid request, could not get directions, maybe check the coordinates'}, status=500)

    radius = float(request.GET['rad'])
    radiusInDegrees = (radius / 2) / 111000

    # Extraire les points de l'itinéraire
    route_points = itinerary['waypoints']
    route_points_db_search = [(lat, long) for long, lat in route_points]
    # Notre polygone englobant
    englobing_polygon : shapely.Polygon = shapely.LineString(route_points).buffer(radiusInDegrees)
    englobing_polygon_db_search : shapely.Polygon = shapely.LineString(route_points_db_search).buffer(radiusInDegrees)

    polygon_outer_bounds = shapely.get_coordinates(englobing_polygon_db_search.exterior).tolist()
    datapoints_in_polygon = DataPoint.objects(location__coordinates__geo_within_polygon=polygon_outer_bounds)
    
    # Bien penser que dans un datapoint, les coordonnées sont stockées en (lat, long) et que les GeoJSON les veulent en long/lat notamment

    # Créer les features GeoJSON
    route_feature = geojson.Feature(geometry=geojson.LineString(route_points), properties={"type": "itinerary"})
    bounding_box_feature = geojson.Feature(geometry=englobing_polygon, properties={"type": "bounding"})
    feature_collection = geojson.FeatureCollection([route_feature, bounding_box_feature])

    return JsonResponse(feature_collection, safe=False)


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
    

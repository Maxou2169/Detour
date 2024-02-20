from django.shortcuts import render
from django.http import HttpResponse, HttpRequest, JsonResponse

from typing import TypedDict
import os

from routingpy import ORS
from routingpy.direction import Directions
from routingpy.exceptions import RouterApiError
from geojson import Feature, FeatureCollection, LineString, Polygon

from detour.models import *
import rdp

class Itinerary(TypedDict):
    waypoints : list[list[float]]
    duration : int
    distance : int

def _get_itinerary(waypoints : list[list[float]]) -> Itinerary:
    router_client = ORS(api_key=os.environ.get('ORS_API_KEY'))
    route = router_client.directions(
        profile="driving-car",
        locations=waypoints
    )
    if isinstance(route, Directions):
        route = route[0]
    return {"waypoints" : route.geometry, "distance" : route.distance, "duration" : route.duration}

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

    return JsonResponse(dict(LineString(coordinates=itinerary['waypoints'])), safe=False)

def get_itinerary_bounding_box(request : HttpRequest) -> HttpResponse:
    '''
        Returns a Leaflet-GeoJSON document with the route as Feature "itinerary",
        and the bounding polygon as "bounding"
    '''
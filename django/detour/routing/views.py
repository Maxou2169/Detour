from django.http import HttpRequest, JsonResponse

from typing import TypedDict
import os
import geojson

from routingpy import ORS
from routingpy.direction import Directions
from routingpy.exceptions import RouterApiError

from detour.models import *

import shapely
import shapely.geometry

class Itinerary(TypedDict):
    waypoints : list[list[float]]
    duration : int
    distance : int

def _get_itinerary(waypoints: list[list[float]]) -> Itinerary:
    router_client = ORS(api_key=os.environ.get('ORS_API_KEY')) # Online routing client
    #router_client = ORS(base_url="https://jupyter.pegeot-kaiser.fr/ors")
    route = router_client.directions(
        profile="driving-car",
        locations=waypoints
    )

    if isinstance(route, Directions):
        route = route[0]

    # Extract the coordinates from the itinerary
    route_geometry = route.geometry

    return {"waypoints": route_geometry, "distance": route.distance, "duration": route.duration}

def get_itinerary(request : HttpRequest) -> JsonResponse:
    '''
        The request takes a JSON document with all the points we need to go through
        {points: [[long, lat], [long, lat], ...]}

        Returns a GeoJSON document with a single LineString with properties "duration" and "distance"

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

def get_itinerary_bounding_box(request: HttpRequest) -> JsonResponse:
    '''
        Gets an itinerary, as a GeoJSON LineString with property "radius" being the radius arround the route for the polygon
        Returns a Leaflet-GeoJSON document with the route as LineString Feature "itinerary",
        and the bounding Polygon as "bounding"
    '''
    if request.method != 'POST':
        return JsonResponse({'error': 'Invalid request method, try using POST'}, status=405)

    try:
        request_content = geojson.loads(request.body)
    except:
        return JsonResponse({'error': 'Invalid GeoJSON'}, status=400)

    if not isinstance(request_content, geojson.LineString):
        return JsonResponse({'error': 'Invalid GeoJSON, check whether it is a LineString'}, status=400)

    try:
        # Obtenir l'itinéraire
        itinerary : Itinerary = _get_itinerary(request_content["coordinates"])
    except:
        return JsonResponse({'error': 'Invalid request, could not get directions, maybe check the coordinates'}, status=400)

    try:
        radius = request_content["properties"]["radius"]
    except KeyError:
        return JsonResponse({'error': 'Invalid GeoJSON, missing radius'}, status=400)
    radius_in_degrees  : float = (float(radius) / 2) / 111000

    # Extraire les points de l'itinéraire
    route_points = itinerary['waypoints']
    englobing_polygon : shapely.Polygon = shapely.LineString(route_points).buffer(radius_in_degrees)

    # Créer les features GeoJSON
    route_feature = geojson.Feature(geometry=geojson.LineString(route_points), properties={"type": "itinerary"})
    bounding_box_feature = geojson.Feature(geometry=englobing_polygon, properties={"type": "bounding"})
    feature_collection = geojson.FeatureCollection([route_feature, bounding_box_feature])

    return JsonResponse(feature_collection, safe=False)

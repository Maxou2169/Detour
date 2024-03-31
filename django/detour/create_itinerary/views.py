from django.http import HttpRequest, JsonResponse, HttpResponseBadRequest
from detour.models import *
from .ItineraryFinder import ItineraryFinder
from search_points.views import _parse_criterias_to_query
from routing.views import _get_itinerary, Itinerary
from search_points.views import _serialize_point_to_json

import shapely
import json

RADIUS_IN_DEGREES = 0.02

def get_points_mapping(request : HttpRequest) -> JsonResponse:
    '''
        A request has the form:
        ```
        {
            criterias : {
                "point" : {A criterias objects like in search_point},
                "itinerary" : {As described in the ontology}
            },
            waypoints : the same as routing.views.get_itinerary
        }
        Returns :
            - An ordered list of DataPoints on the itinierary
    '''
    if request.method != "POST":
        return JsonResponse({"error": "Your method is not POST"}, 400)
    json_request = json.loads(request.body)
    user_defined_waypoints : list[list[float]] = json_request["geoJsonWaypoints"]["coordinates"]
    
    initial_itinerary : Itinerary = _get_itinerary(user_defined_waypoints)
    englobing_polygon : shapely.Polygon = shapely.LineString(initial_itinerary["waypoints"]).buffer(RADIUS_IN_DEGREES)
    point_criterias_q : Q = _parse_criterias_to_query(json_request["criterias"]["point"])
    point_criterias_q &= Q(location__coordinates__geo_within_polygon=list(englobing_polygon.exterior.coords))
    points : list[DataPoint] = list(DataPoint.objects(point_criterias_q)) # No lazy loading
    
    itinerary_criterias : dict = {**{"__user_defined_waypoints": user_defined_waypoints}, **json_request["criterias"]}
    itin_finder : ItineraryFinder = ItineraryFinder(initial_itinerary, points, itinerary_criterias)
    itinerary_points : list[DataPoint] = itin_finder.find_itinerary()
    return JsonResponse([_serialize_point_to_json(p) for p in itinerary_points], safe=False)

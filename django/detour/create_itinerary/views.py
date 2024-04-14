from django.http import HttpRequest, JsonResponse, HttpResponseBadRequest
from detour.models import *
from .ItineraryFinder import ItineraryFinder, sort_points_by_position_to_line, NotEnoughChoiceProvidedException
from search_points.views import _parse_criterias_to_query
from routing.views import _get_itinerary, Itinerary
from search_points.views import _serialize_point_to_json

import shapely
import geojson
import json

RADIUS_IN_DEGREES = 0.05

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
        ```
        Returns :
        ```
        {
            points : DataPoint | {coordinates}, (soit un datapoint soit une addresse, pour les points d'étape)
            itinerary : a geojson linestring feature
        }
        ```
            - An ordered list of DataPoints on the itinierary
    '''
    if request.method != "POST":
        return JsonResponse({"error": "Your method is not POST"}, 400)
    json_request = json.loads(request.body)
    user_defined_waypoints : list[list[float]] = json_request["geoJsonWaypoints"]["coordinates"]
    
    correct = False
    search_radius = RADIUS_IN_DEGREES
    # In case some must have criterias cannot be validated in such a small zone
    while not correct:
        try:
            # Loading points
            initial_itinerary : Itinerary = _get_itinerary(user_defined_waypoints)
            englobing_polygon : shapely.Polygon = shapely.LineString(initial_itinerary["waypoints"]).buffer(RADIUS_IN_DEGREES)
            #point_criterias_q : Q = _parse_criterias_to_query(json_request["criterias"]["point"])
            point_criterias_q : Q = Q()
            point_criterias_q &= Q(location__coordinates__geo_within_polygon=list(englobing_polygon.exterior.coords))
            point_criterias_q &= Q(criterias__exists=True)
            points : list[DataPoint] = list(DataPoint.objects(point_criterias_q)) # No lazy loading
            points = filter(lambda p: p.criterias.simplified_tag is not None not in user_defined_waypoints, points)


            itinerary_criterias : dict = {**{"__user_defined_waypoints": user_defined_waypoints, "__start_time": datetime.datetime.now()}, **json_request["criterias"]["itinerary"]}
            itin_finder : ItineraryFinder = ItineraryFinder(initial_itinerary, points, itinerary_criterias)
            itinerary_points : list[DataPoint] = itin_finder.find_itinerary()
            correct = True
        except NotEnoughChoiceProvidedException as e:
            print(search_radius, e)
            search_radius *= 1.1 # Up by ten % at each time
    
    new_itinerary_waypoints : list[list[float]] = [point.location.coordinates["coordinates"] for point in itinerary_points] + user_defined_waypoints[1:-1]
    new_itinerary_waypoints = [user_defined_waypoints[0]] + sort_points_by_position_to_line(new_itinerary_waypoints, initial_itinerary["waypoints"]) + [user_defined_waypoints[-1]]
    new_itinerary = _get_itinerary(new_itinerary_waypoints)

    # Extraire les points de l'itinéraire
    route_points = new_itinerary['waypoints']

    # Créer la features GeoJSON
    route_feature = geojson.Feature(geometry=geojson.LineString(route_points), properties={"type": "itinerary"})
    return JsonResponse({
        "points": [_serialize_point_to_json(p) for p in itinerary_points],
        "itinerary": route_feature
    }, safe=False)

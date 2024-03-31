from django.http import HttpRequest, JsonResponse, HttpResponseBadRequest
from detour.models import *
from .ItineraryFinder import ItineraryFinder
from search_points.views import _parse_criterias_to_query
import geojson
import math
import random
import json
import time
from functools import cache
from routing.views import _get_itinerary, Itinerary
from search_points.views import _serialize_point_to_json
import shapely

INF = 10**9


T_point_with_coordinates = DataPoint | geojson.Point
T_list_of_points_with_coordinates = list[list[float]] | geojson.LineString

TIMEOUT_SECONDS : float = 5
RADIUS_IN_DEGREES : float = 0.012 # ~1km

def _distance(point1 : list[float], point2 : list[float]) -> float:
    '''
        Returns the distance between two points
    '''
    return math.sqrt((point1[0] - point2[0])**2 + (point1[1] - point2[1])**2)


def closest_point_index_in_line(point : list[float], line : list[list[float]]) -> int:
    '''
        Given a point and a line, returns the index of the closest point in the line
    '''
    return min(range(len(line)), key=lambda x: _distance(point, line[x])) # TODO Dichotomie

def sort_points_by_distance_to_line(points : list[list[float]], line : list[list[float]]) -> list[list[float]]:
    '''
        Given a list of points and a line, returns the list of points sorted by their distance to the line
    '''
    return sorted(points, key=lambda x: closest_point_index_in_line(x, line))

def _F_time_diff_between_itineraries(itin1 : Itinerary, itin2 : Itinerary) -> float:
    '''
        Given two itineraries, returns the percentage of difference between them
        This value can be negative in [0,1]
    '''
    return abs((itin1["duration"] - itin2["duration"]) / itin1["duration"])

def _F_interest_of_points(points : list[DataPoint]) -> float:
    '''
        Returns 0 if the the points are intreseting, up to 1 otherwise
        Formula : 1 - (sum of interestingness of points) / (number of points)
    '''
    return 1 - sum([point.criterias.numerical_interest 
                    if point.criterias is not None and point.criterias.numerical_interest is not None 
                    else 0.5 for point in points]) / len(points)

def _F_must_have_element(points : list[DataPoint], criterias : dict) -> float:
    '''
    This function asserts that if there are must-haves in the criterias, they are all here
    TODO : Implment time constraints
    This function is boolean, returns 0 if everything is here, 1 otherwise
    '''
    if not "must_have_element" in criterias:
        return 0
    for must_have in criterias["must_have_element"]:
        if not any([point.criterias.simplified_tag == must_have["simplified_tag"] for point in points]):
            return 1
    return 0

def _F_time_constraints(points : list[DataPoint], criterias : dict) -> float:
    ''' 
    This function asserts that the length of all '''
    if not "activities_duration" in criterias:
        return 0
    total_duration = sum([point.criterias.estimated_duration for point in points])
    if total_duration > criterias["activities_duration"]["to"]:
        return 1
    else:
        return 0

def _F(chosen_points : list[DataPoint], itinerary : Itinerary, itin_criterias : dict) -> float:
    '''
        Our evaluation function for itineraries
    '''
    new_itinerary_waypoints : list[list[float]] = [point.location.coordinates["coordinates"] for point in chosen_points] + itin_criterias["__user_defined_waypoints"]
    new_itinerary_waypoints = sort_points_by_distance_to_line(new_itinerary_waypoints, itinerary["waypoints"])
    new_itinerary : Itinerary = _get_itinerary(new_itinerary_waypoints)
    
    return (_F_time_diff_between_itineraries(itinerary, new_itinerary) +
            _F_interest_of_points(chosen_points) + 
            _F_must_have_element(chosen_points, itin_criterias) * INF)


def choose_points(points : list[DataPoint], previous_choice : list[DataPoint], itin_criterias : dict) -> list[DataPoint]:
    return random.choices(points, k=5) # TODO : Parse criterias if there is a limit

def old_get_points_mapping(request : HttpRequest) -> JsonResponse:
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
    points : list[DataPoint] =list(DataPoint.objects(location__coordinates__geo_within_polygon=list(englobing_polygon.exterior.coords))) # No lazy loading


    current_choice : list[DataPoint] = choose_points(points, [], json_request["criterias"])
    start_search_time : float = time.time()
    criterias = {"__user_defined_waypoints": user_defined_waypoints}
    i = 0
    while time.time() < start_search_time + TIMEOUT_SECONDS:
        print(i)
        i += 1
        new_choice : list[DataPoint] = choose_points(points, current_choice, json_request["criterias"])
        if _F(new_choice, initial_itinerary, criterias) < _F(current_choice, initial_itinerary, criterias):
            current_choice = new_choice

    return JsonResponse([_serialize_point_to_json(p) for p in current_choice], safe=False)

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

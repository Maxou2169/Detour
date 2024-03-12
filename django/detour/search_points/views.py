from django.http import HttpRequest, JsonResponse
from detour.models import *
import json
import geojson
from typing import TypedDict, TypeGuard
from math import cos, radians

def _check_criterias_validity(criterias : dict) -> bool:
    return True

def _serialize_point_to_json(point : DataPoint) -> dict:
    point_serialized = point.to_mongo()
    del point_serialized["_id"]
    return point_serialized

def _meters_to_degrees(meters : float, latitude : float = 4.5) -> float:
    return meters / 111000

def list_depth(l : list) -> int:
    if isinstance(l, list):
        return 1 + list_depth(l[0])
    else:
        return 0

def _parse_criterias_to_query(criterias : dict) -> dict:
    '''
        Given the JSON document of criterias, returns a dict that can be used to filter the points
    '''

    query = dict()
    if "estimated_duration" in criterias:
        query["criterias__estimated_duration__lte"] = criterias["estimated_duration"]["to"] if "to" in criterias["estimated_duration"] else 65535
        query["criterias__estimated_duration__gte"] = criterias["estimated_duration"]["from"] if "from" in criterias["estimated_duration"] else 0
    
    if "age_category" in criterias:
        query["criterias__age_category__in"] = [AgeEnum(value) for value in criterias["age_category"]]
    
    if "tags" in criterias:
        query["criterias__simplified_tag__in"] = [SimplfiedTagsEnum(value) for value in criterias["tags"]]
    
    if "price" in criterias:
        query["prices__min_price__lte"] = criterias["price"]["to"] if "to" in criterias["price"] else 65535
        query["prices__max_price__gte"] = criterias["price"]["from"] if "from" in criterias["price"] else 0
    
    return query


def search(request : HttpRequest) -> JsonResponse:
    '''
        Search for points in the database.
        Takes a JSON made of
            -> geometry : a GeoJSON gemoetry with a radius property in meters
            -> criterias : a list of criterias to filter the points, following the TypedDict definition hereabove
        
        Returns:
            -> A JSON-like list of points
    '''

    if request.method != "POST":
        return JsonResponse({"error": "POST Method required"}, status=405)

    try:
        request_content : dict = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)
    
    if not all(x in request_content for x in ["geometry", "criterias"]):
        return JsonResponse({"error": "Missing parameters, check that you have `geometry` and `criterias`"}, status=400)
    
    try:
        request_geometry = geojson.loads(json.dumps(request_content["geometry"]))
    except:
        return JsonResponse({"error": "Invalid geometry"}, status=400)
    
    if not "properties" in request_geometry or not "radius" in request_geometry["properties"]:
        return JsonResponse({"error": "Invalid geometry, missing radius"}, status=400)
    radius : float = float(request_geometry["properties"]["radius"])

    if not _check_criterias_validity(request_content["criterias"]):
        return JsonResponse({"error": "Invalid criterias"}, status=400)
    
    # Now we begin the important work
    geospatial_selector : dict = dict()
    if isinstance(request_geometry, geojson.Point):
        geospatial_selector = {"location__coordinates__geo_within_center": [request_geometry["coordinates"], _meters_to_degrees(radius)]}
    elif isinstance(request_geometry, geojson.Polygon):
        if list_depth(request_geometry["coordinates"]) >=3:
            # In some cases we have [[[],[],[]]] instead of [[],[],[]]
            request_geometry["coordinates"] = request_geometry["coordinates"][0]
        geospatial_selector = {"location__coordinates__geo_within_polygon": request_geometry["coordinates"]}
    else:
        return JsonResponse({"error": "Invalid geometry, check whether it is a Point or a Polygon"}, status=400)
    
    query_parameters : dict = geospatial_selector | _parse_criterias_to_query(request_content["criterias"])
    return JsonResponse([_serialize_point_to_json(x) for x in DataPoint.objects(**query_parameters)], safe=False, status=200)
from detour.models import DataPoint
from routing.views import Itinerary, _get_itinerary

import math
import functools
import random
import datetime

INF = 10**9

class Point():
    def __init__(self, coordinates : list[float], evaluation : float, value : DataPoint) -> None:
        self.coordinates : list[float] = coordinates
        self.evaluation : float = evaluation
        self.value : DataPoint = value

    def __hash__(self) -> int:
        return hash(frozenset(self.coordinates))

def _length_of_line(line : list[list[float]]) -> float:
    '''
        Returns the length of a line
    '''
    return sum([_distance(line[i], line[i+1]) for i in range(len(line) - 1)])

def _distance(point1 : list[float], point2 : list[float]) -> float:
    '''
        Returns the distance between two points
    '''
    return math.sqrt((point1[0] - point2[0])**2 + (point1[1] - point2[1])**2)

def in_square(p1 : Point, x : int, p2 : Point):
    '''
        Returns true if p2 is in the sqaure of center p1 and of size x
    '''
    return abs(p1.coordinates[0] - p2.coordinates[0]) < x and abs(p1.coordinates[1] - p2.coordinates[1]) < x

def _distance_to_line(point : list[float], line : list[list[float]]) -> float:
    '''
        Returns the distance between a point and a line
    '''
    return min([_distance(point, line_point) for line_point in line])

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

def datetime_is_in_point_openings(d : datetime.datetime, point : DataPoint) -> bool:
    '''
        Returns True if the datetime is in the opening hours of the point
        Dastastrcutre of dates is :
        {}
    '''
    return True

class ItineraryFinder():
    def __init__(self, original_itinerary : Itinerary, points : list[DataPoint], criterias : dict) -> None:
        self.original_itinerary  = original_itinerary
        self.original_itinerary_distance = _length_of_line(original_itinerary["waypoints"])
        self.original_points = points
        self.criterias = criterias

        self.points : Point = [Point(point.location.coordinates["coordinates"], self.evaluate_point(point), point) for point in points]
        #A zone, in degrees, where we consider that two points are neighbours
        self.NEIGHBOUR_ZONE = 0.005 # TODO Better calculation - 5km for now

        self.neighbours : dict[Point, list[Point]] = {point : self.find_neighbours(point) for point in self.points}

    def find_neighbours(self, point : Point) -> list[Point]:
        '''
            Returns the list of neighbors of a point, ordered by importance
        '''
        neighbouring_point= []
        for other_point in self.points:
            if in_square(point, self.NEIGHBOUR_ZONE, other_point):
                neighbouring_point.append(other_point)

        return sorted(neighbouring_point, key=lambda x: x.evaluation)
    
    def evaluate_point(self, point : DataPoint) -> float:
        '''
            Returns the score of a point
        '''
        numerical_interest = 1 - (point.criterias.numerical_interest 
                    if point.criterias is not None and point.criterias.numerical_interest is not None 
                    else 0.5)
        f_distance = _distance_to_line(point.location.coordinates["coordinates"], self.original_itinerary["waypoints"]) / _length_of_line(self.original_itinerary["waypoints"])
        return numerical_interest + f_distance

    def __estimate_start_time_of_points(self, list_of_chosen_points : list[Point], new_itinerary_waypoints : list[list[float]]) -> list[datetime.datetime]:
        '''
            Returns the estimated start time of the points
        '''
        # For each point, know arround when he should happen
        minutes_per_degree : float = 100
        time : datetime.datetime = self.criterias["__start_time"]
        estimated_sart_point_of_event : list[datetime.datetime] = []
        index_of_current_waypoint = 0
        for point in list_of_chosen_points:
            # For each point of the user_defined_waypoints, we add to the time @ 70kph, and when at a point we store a "commit" and then add the time of the activity
            while new_itinerary_waypoints[index_of_current_waypoint] != point.coordinates and index_of_current_waypoint < len(new_itinerary_waypoints) - 1:
                time += datetime.timedelta(minutes=minutes_per_degree * _distance(new_itinerary_waypoints[index_of_current_waypoint], new_itinerary_waypoints[index_of_current_waypoint + 1]))
                index_of_current_waypoint += 1
            estimated_sart_point_of_event.append(time)
            time += datetime.timedelta(minutes=point.value.criterias.estimated_duration if point.value.criterias.estimated_duration is not None else 60)
        return estimated_sart_point_of_event

    def evaluate_itinerary(self, list_of_chosen_points : list[Point]) -> float:
        '''
            Returns the score of an itinerary
        '''
        score = 0
        # Point evaluation
        # 5 - (0.9+0.8+.7+.7)
        score += (len(list_of_chosen_points) - sum([point.evaluation for point in list_of_chosen_points])) * 1

        # Total itinerary distance is inferior to the previous one
        new_itinerary_waypoints : list[list[float]] = [point.value.location.coordinates["coordinates"] for point in list_of_chosen_points] + self.criterias["__user_defined_waypoints"]
        new_itinerary_waypoints = sort_points_by_distance_to_line(new_itinerary_waypoints, self.original_itinerary["waypoints"])
        new_itin_distance = _length_of_line(new_itinerary_waypoints)
        
        if new_itin_distance > self.original_itinerary_distance:
            score += 0.5 + (new_itin_distance - self.original_itinerary_distance) / self.original_itinerary_distance
        else:
            score += 0.5 - (self.original_itinerary_distance - new_itin_distance) / self.original_itinerary_distance

        # Total duration is inferior to the maximum
        if "activities_duration" in self.criterias:
            total_duration = sum([point.value.criterias.estimated_duration if point.value.criterias.estimated_duration is not None else 60 for point in list_of_chosen_points])
            if total_duration > self.criterias["activities_duration"]["to"]:
                score += 1 * INF
        
        # Must have element
        # All the points expressed in minutes in the current day
        estimated_sart_point_of_event = [(x.hour *60 + x.minute) for x in self.__estimate_start_time_of_points(list_of_chosen_points, new_itinerary_waypoints)]
        if "must_have_element" in self.criterias:
            for must_have in self.criterias["must_have_element"]:
                # If no point matches the criteria
                if not any([point.value.criterias.simplified_tag == must_have["simplified_tag"] for point in list_of_chosen_points]):
                    score += 1 * INF
                else:
                    found_ok_point : bool = False
                    for point in filter(lambda x: x[1].value.criterias.simplified_tag == must_have["simplified_tag"], enumerate(list_of_chosen_points)):
                        # If the point is not in the right time
                        if must_have["start_time"] <= estimated_sart_point_of_event[point[0]] <= must_have["end_time"]:
                            print("HOURRAY")
                            found_ok_point = True
                            break
                    if not found_ok_point:
                        score += 1 * INF
            
        # Diversity in terms of category
        diversity_score = len(set([point.value.criterias.simplified_tag for point in list_of_chosen_points])) / len(list_of_chosen_points)
        score += 1 - diversity_score

        return score

    def find_itinerary(self) -> list[Point]:
        '''
            Returns the new itinerary
        '''
        chosen_points : list[Point] = random.choices(self.points, k=5) # TODO Change here for the right number
        evaluation : float = 1000 * INF
        has_changed : bool = True
        while has_changed:
            print("Iteration")
            has_changed = False
            for idx, point in enumerate(chosen_points):
                for idx_n, neighbour in enumerate(self.neighbours[point]):
                    # Assure that the point is not yet stored in the choices
                    if hash(neighbour) in [hash(point) for point in chosen_points]:
                        print("Already in")
                        continue
                    copy = chosen_points.copy()
                    copy[idx] = neighbour
                    copy_eval = self.evaluate_itinerary(copy)
                    print(f"[{idx}/{len(chosen_points)}] - Neighbours : {idx_n}/{len(self.neighbours[point])} - [Before {evaluation:.3f} -- After {copy_eval:.3f}] or in INFs : {evaluation / INF:.2f} - {neighbour.value.criterias.simplified_tag}")
                    # If the eval is better 
                    if copy_eval < evaluation:
                        evaluation = copy_eval
                        chosen_points[idx] = neighbour
                        has_changed = True
                        # If the eval is still not optimal (meaning > INF), we keep looking
                        if copy_eval < INF:
                            break
        
        chosen_points = sorted(chosen_points, key=lambda x: closest_point_index_in_line(x.coordinates, self.original_itinerary["waypoints"]))
        print(f"Score when returning the itinerary : {evaluation:.3f} or in INFs : {evaluation / INF:.2f}")
        return [point.value for point in chosen_points]
    
from detour.models import DataPoint
from routing.views import Itinerary, _get_itinerary

import math
import functools
import random
import datetime
from typing import Iterable
from detour.models import SimplfiedTagsEnum

INF = 10**6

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

def sort_points_by_position_to_line(points : list[list[float]], line : list[list[float]]) -> list[list[float]]:
    '''
        Given a list of points and a line, returns the list of points sorted by their distance to the line
    '''
    return sorted(points, key=lambda x: closest_point_index_in_line(x, line))


class Evaluator():
    '''
        The basis of this evaluation is that the lower the better, with a limit of 0
        A failing score, meaning that the itinerary fails at following a criteria, is represented by a score > INF

    '''
    def __init__(self, criterias : dict) -> None:
        self.__criterias = criterias

    def is_better(self, score1 : float, score2 : float) -> bool:
        '''
            Returns if score1 is better than score2
        '''
        return score1 < score2
    
    def is_failing(self, score1 : float) -> bool:
        '''
            Returns if the score is a failing score
        '''
        return score1 >= INF

    def evaluate_point(self, point : Point) -> float:
        '''
            Returns the evaluation of a point
        '''
        
        numerical_interest = 1 - (point.criterias.numerical_interest 
                    if point.criterias is not None and point.criterias.numerical_interest is not None 
                    else 0.5)
        #f_distance = _distance_to_line(point.location.coordinates["coordinates"], self.original_itinerary["waypoints"]) / _length_of_line(self.original_itinerary["waypoints"])
        f_distance = 0
        return numerical_interest + f_distance

    def __estimate_start_time_of_points(self, list_of_chosen_points : list[Point]) -> dict[Point, datetime.datetime]:
        '''
        Given a list_of_chosen_points, returns the estimated start time of the points based on the waypoints
        With `__start_time` 
            Returns the estimated start time of the points
        '''
        '''
        Algorithm
        - wp_arr : Create an array that mixes the user defined waypoints and the points
        - ret_dict : Create a dictionary that maps the points to their starting time
        - time : start time in criterias
        - For each point
            - While wp_arr[i] != point.coordinates
                - Add the time of the distance between wp_arr[i] and wp_arr[i+1] @ 70kph
                - i+=1
            - Add the time of the activity
            - ret_dict[point] = time
        '''
        if any(map(lambda cat : cat not in self.__criterias, ["__start_time", "__user_defined_waypoints"])):
            raise Exception("Missing criterias to estimate the start time of the points")
        # For each point, know arround when he should happen
        list_of_chosen_points = sorted(list_of_chosen_points, key=lambda x: closest_point_index_in_line(x.coordinates, self.__criterias["__user_defined_waypoints"]))
        minutes_per_degree : float = 1000
        time : datetime.datetime = self.__criterias["__start_time"]
        est_start_time_points : dict[Point, datetime.datetime] = {}
        wp_arr = sort_points_by_position_to_line(
            self.__criterias["__user_defined_waypoints"] + [point.coordinates for point in list_of_chosen_points],
            self.__criterias["__user_defined_waypoints"]
        )
        i = 0
        for point in list_of_chosen_points:
            while wp_arr[i] != point.coordinates and i < len(wp_arr) - 1:
                time += datetime.timedelta(minutes=minutes_per_degree * _distance(wp_arr[i], wp_arr[i+1]))
                i += 1
            est_start_time_points[point] = time
            time += datetime.timedelta(minutes=point.value.criterias.estimated_duration if point.value.criterias.estimated_duration is not None else 60)
        return est_start_time_points

    def __F_must_have_element(self, list_of_chosen_points : list[Point]) -> float:
        '''
        Given a list of points, looks in thee criterias if the must_have_element is respected
        Returns a score of 0 if totally respected, at least 2*INF if there is no point that respects the criteria
        Something > INF if there is a point that respects the criteria but not at the right time
        '''
        '''
        Formula : INF + 
        '''
        if "must_have_element" not in self.__criterias:
            raise Exception("Called __F_must_have_element without must_have_element in the criterias")

        est_start_time_of_points : dict[Point, datetime.datetime] = self.__estimate_start_time_of_points(list_of_chosen_points)
        max_time_diff = INF
        for must_have in self.__criterias["must_have_element"]:
            valid_points = list(filter(lambda x: x.value.criterias.simplified_tag == must_have["simplified_tag"], list_of_chosen_points))
            # If no point matches the criteria
            if not valid_points:
                return 2 * INF
            else:
                must_have_time = datetime.date.today() + datetime.timedelta(minutes=must_have["period"]["from"])
                delta = datetime.timedelta(minutes=must_have["period"]["to"] - must_have["period"]["from"])
                # Compute the time difference between the start time of the point and the time of the criteria
            for point in valid_points:
                if must_have_time <= est_start_time_of_points[point] <= must_have_time + delta:
                    max_time_diff = 0
                    break # We found an okay value
                else:
                    max_time_diff = min(max_time_diff, abs(est_start_time_of_points[point] - must_have_time))
        
        if max_time_diff == 0:
            return 0
        else:
            return INF + (max_time_diff * (INF/100))
        
    def evaluate_itinerary(self, itinerary : list[Point]) -> float:
        '''
            Returns the evaluation of an itinerary
        '''
        '''
        FOrmula
        - Build a dict with the names === importance if exists
        - Ponderate accrding to the importance
        '''
        ponderation = { # Our ponderation
            "point_evaluations" : 1,
            "activities_duration": 1,
            "must_have_element": 1,
            "diversity": 10000
        }
        # Modified by the user
        ponderation = {
            **ponderation,
            **self.__criterias["importance"],
            **{key: self.__criterias["importance"][key] + ponderation[key] for key in set(self.__criterias.keys()).intersection(set(ponderation.keys()))}
        }

        score : dict[str, float] = {}

        # Sum of point evaluations
        score["point_evaluations"] = len(itinerary) - sum([point.evaluation for point in itinerary])

        # Total duration of activities
        if "activities_duration" in self.__criterias:
            total_duration = sum([point.value.criterias.estimated_duration if point.value.criterias.estimated_duration is not None else 60 for point in itinerary])
            if total_duration > self.__criterias["activities_duration"]["to"]:
                score["activities_duration"] = (INF + (total_duration - self.__criterias["activities_duration"]["to"]) * (INF/100))
            else:
                score["activities_duration"] = 0

        if "must_have_element" in self.__criterias:
            score["must_have_element"] = self.__F_must_have_element(itinerary)
        else:
            score["must_have_element"] = 0

        # Diversity in terms of category
        score["diversity"] = 1 - len(set([point.value.criterias.simplified_tag for point in itinerary])) / len(itinerary)

        # Ponderation
        return sum([score[key] * ponderation[key] for key in score])

class NotEnoughChoiceProvidedException(Exception):
    def __init__(self, mess : str):
        super().__init__(mess)

class ItineraryFinder():
    def __init__(self, original_itinerary : Itinerary, points : list[DataPoint], criterias : dict) -> None:
        self.original_itinerary : Itinerary = original_itinerary
        self.original_itinerary_distance : float = _length_of_line(original_itinerary["waypoints"]) # In degrees
        self.criterias : dict = criterias

        self.evaluator = Evaluator(criterias)

        self.points : list[Point] = [Point(point.location.coordinates["coordinates"], self.evaluator.evaluate_point(point), point) for point in points]

        #A zone, in degrees, where we consider that two points are neighbours
        self.NEIGHBOUR_ZONE = 0.005
        self.neighbours : dict[Point, list[Point]] = self.__build_neighbours()

    def __build_neighbours(self) -> dict[Point, list[Point]]:
        '''
            Based on the criterias, builds the nieighbours of all points
            If a simplfied_tag is concerned by a category, all the points of this tag are neighbours
            If not, the closest points are concerned

            We guarantee that the neighbours are sorted by point evaluation (the better at the start)
        '''
        neighbours : dict[Point, list[Point]] = {}
        points_already_handled = []
        # For all the points in a category required by a criteria
        if "must_have_element" in self.criterias:
            categories = map(lambda mhe: mhe["simplified_tag"], self.criterias["must_have_element"])
            for category in categories:
                points_in_category : Iterable = sorted(filter(lambda x: x.value.criterias.simplified_tag == SimplfiedTagsEnum(category), self.points), key=lambda point: point.evaluation)
                for point in points_in_category:
                    neighbours[point] = points_in_category
                
                points_already_handled += points_in_category
        
        # For all the other points
        for point in filter(lambda point: point not in points_already_handled, self.points):
            neighbouring_points : list[Point] = []
            for other_point in self.points:
                if in_square(point, self.NEIGHBOUR_ZONE, other_point):
                    neighbouring_points.append(other_point)
            neighbours[point] = sorted(neighbouring_points, key=lambda point: point.evaluation)
        
        return neighbours

    
    def __initial_choice_of_points(self) -> list[Point]:
        '''
            Based on the criterias, builds an initial choice of points
            If there are "mandatory" points, they are put first in the choice
            Then, the rest is chosen based on random choice
        '''
        point_choice = []
        total_points : int = self.criterias["number_of_points"]["to"] if "number_of_points" in self.criterias else 5
        for category in map(lambda mhe: mhe["simplified_tag"], self.criterias["must_have_element"]):
            print(self.points[0].value.criterias["simplified_tag"])
            try:
                point_choice.append(
                    random.choice(list(filter(lambda x: x.value.criterias["simplified_tag"] == SimplfiedTagsEnum(category), self.points)))
                )
            except IndexError:
                raise NotEnoughChoiceProvidedException(f"Not enough points in the category {category}")
        point_choice += random.choices(self.points, k=(total_points - len(point_choice))) # TODO Change here for the right number

        return point_choice
    
    def find_itinerary(self) -> list[DataPoint]:
        '''
            Returns the new itinerary
            The points are ordered by how they should be visited
        '''
        '''
            Greedy pursuit algorithm:
            - We start with an initial choice of points
            - We iterate over all the points, and for each point, we iterate over its neighbours
            - If the evaluation of the new itinerary is better, we keep it
            - If not, we keep the old itinerary
            - We continue until we have no more changes 
        '''
        print("Start")
        try:
            list_of_chosen_points : list[Point] = self.__initial_choice_of_points()
        except NotEnoughChoiceProvidedException as e:
            raise NotEnoughChoiceProvidedException(e)
        print("Chosen points")

        i = 0
        evaluation : float = 1000 * INF
        has_changed : bool = True
        while has_changed:
            has_changed = False
            print(i)
            for idx, point in enumerate(list_of_chosen_points):
                for neighbour in self.neighbours[point]:
                    copy = list_of_chosen_points.copy()
                    copy[idx] = neighbour
                    copy_eval = self.evaluator.evaluate_itinerary(copy)
                    # If the eval is better 
                    if self.evaluator.is_better(copy_eval, evaluation):
                        evaluation = copy_eval
                        list_of_chosen_points[idx] = neighbour
                        has_changed = True
                        # We will just iterate over all the nieghbours to see if one is even better
                        # If the eval is still not optimal (meaning > INF), we keep looking
                        # if not self.evaluator.is_failing(copy_eval):
                        #     break
            i += 1
        
        return [p.value for p in list_of_chosen_points]

class OldItineraryFinder():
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
        new_itinerary_waypoints = sort_points_by_position_to_line(new_itinerary_waypoints, self.original_itinerary["waypoints"])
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
    
# from django.test import TestCase
from unittest import TestCase
from .ItineraryFinder import Point, in_square
# Create your tests here.

class ItineraryFinderHelperFunctionsTests(TestCase):
    def test_points_in_square(self):
        self.assertTrue(in_square(Point(0, 0),1,  Point(0, 0)))
        self.assertTrue(in_square(Point(0, 0),1,  Point(1, 0)))
        self.assertTrue(in_square(Point(0, 0),1,  Point(1, 1)))
        self.assertFalse(in_square(Point(0, 0),1,  Point(0, 2)))
        self.assertFalse(in_square(Point(0, 0),1,  Point(2, 2)))

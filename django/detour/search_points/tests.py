from django.test import Client
from unittest import TestCase
from detour.models import *
from mongoengine import connect, disconnect
import mongomock

# Create your tests here.

# Use MonogMock to test the models

'''
    Test cases:
    - Missing one of the keys, return 400
    - Invalid JSON, return 400
    - Invalid geometry (not a point nor a polygon), return 400
    - Invalid geometry (missing radius), return 400
    - Create a mock point at coordinates, request where the point would be in the circle, return the point -> 200 OK
    - Create a mock point at coordinates, request where the point would be in the polygon, return the point -> 200 OK

    Test that the three endpoints are working, but ultimately they are plugged to the same thingy

    SEE : https://docs.mongoengine.org/guide/mongomock.html
'''

class NeedsADatabaseTestCase(TestCase):
    def setUp(self) -> None:
        # disconnect() # For the default connection in detour.settings
        # connect('mongoenginetest', host='mongodb://localhost', mongo_client_class=mongomock.MongoClient)
        # conn = get_connection()
        return super().setUp()
    
    def __populate_database(self) -> None:
        '''
            Create two points into the database, separated by a few hundred meters
            We will use them to have points inside and outside the circle/polygon
        '''
        pass

    def tearDown(self) -> None:
        # disconnect()
        return super().tearDown()
    
class SearchPointTestCase(NeedsADatabaseTestCase):
    def setUp(self) -> None:
        self.c = Client()
        return super().setUp()
    
    def test_search_point_wrong_cases(self) -> None:
        req = self.c.get('/search_points/')
        self.assertEqual(req.status_code, 405)

        req = self.c.post('/search_points/', data="", content_type="application/json")
        self.assertEqual(req.status_code, 400)

        req = self.c.post('/search_points/', 
                          data='{"geometry": {"type": "Point", "coordinates": [4.818148885777764, 45.7561061948522], "properties": {"radius": 200}}}', 
                          content_type="application/json")
        self.assertEqual(req.status_code, 400) # Because no criterias
    
    def test_search_point_circle(self) -> None:
        req_content = '''
        {
            "geometry": {
                "type": "Point",
                "coordinates": [4.818148885777764, 45.7561061948522],
                "properties": {
                    "radius" : 200
                }
            },
            "criterias": {}
        }'''
        req = self.c.post('/search_points/', data=req_content, content_type="application/json")
        self.assertEqual(req.status_code, 200)
        self.assertIsInstance(req.json(), list)
    
    def test_search_point_polygon(self) -> None:
        req_content = '''
        {
            "geometry": {
                "type": "Polygon",
                "coordinates": [
                    [[4.818148885777764, 45.7561061948522], [4.814811132071068, 45.758501992719566], [4.818148885777764, 45.7561061948522]]
                ],
                "properties": {"radius" : 1000}
            },
            "criterias": {}
        }''' # Technically this is a Line, and a Polygon
        req = self.c.post('/search_points/', data=req_content, content_type="application/json")
        self.assertEqual(req.status_code, 200)
        self.assertIsInstance(req.json(), list)

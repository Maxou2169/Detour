from django.test import Client
from unittest import TestCase # Important to import from here since Django will try to rollback the db after 
from .views import _get_itinerary, Itinerary

class RoutingTestCase(TestCase):
    def setUp(self) -> None:
        self.c = Client()
        super().setUp()

    def test_routing_bbox_is_up(self) -> None:
        req_content = '''
        {
            "type": "LineString",
            "coordinates": [
                [4.818148885777764, 45.7561061948522],
                [4.814811132071068, 45.758501992719566]
            ],
            "properties": {
                "radius" : 200
            }
        }'''
        req = self.c.post('/routing/itinerary_bounding_box', data=req_content, content_type="application/json")
        self.assertEqual(req.status_code, 200)
        self.assertEqual(req.json()['type'], 'FeatureCollection')
    
    def test_routing_bbox_wrong_cases(self) -> None:
        req = self.c.get('/routing/itinerary_bounding_box')
        self.assertEqual(req.status_code, 405)

        req = self.c.post('/routing/itinerary_bounding_box', data="", content_type="application/json") # Important because Client.post would try to parse form data else
        self.assertEqual(req.status_code, 400)

        req = self.c.post('/routing/itinerary_bounding_box', data='{"type": "Point", "coordinates": [4.818148885777764, 45.7561061948522], "properties": {"radius": 200}}', content_type="application/json")
        self.assertEqual(req.status_code, 400)
    
    def test_api_call_to_routing_engine(self) -> None:
        itinerary : Itinerary = _get_itinerary([[4.818148885777764, 45.7561061948522], [4.814811132071068, 45.758501992719566]])
        self.assertIsInstance(itinerary, dict)
        self.assertIn('waypoints', itinerary)
        self.assertIsInstance(itinerary['waypoints'], list)
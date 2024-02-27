#from django.test import TestCase
from unittest import TestCase
from django.test import Client
from .views import proxy_view, get_coordinates_of_address

# Create your tests here.

class AutocompleteAddresseTest(TestCase):
    def setUp(self) -> None:
        self.c = Client()
        return super().setUp()
    
    def test_proxy(self) -> None:
        query = '10 Av St-Just Nevers'
        req = self.c.get(f'/autocomplete_address/proxy?addr={query}')
        self.assertEqual(req.status_code, 200)
        self.assertEqual(req.json()['features'][0]['properties']['label'], "10 Avenue Saint Just 58000 Nevers")
    
    def test_coordinates(self) -> None:
        query = '10 Av St-Just Nevers'
        req = self.c.get(f'/autocomplete_address/get_coordinates_of_address?addr={query}')
        self.assertEqual(req.status_code, 200)
        self.assertEqual(req.json()['coordinates'], [3.157207, 46.990457])
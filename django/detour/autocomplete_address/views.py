from django.shortcuts import render
from django.http import JsonResponse, HttpRequest
import requests

def proxy_view(request : HttpRequest) -> JsonResponse:
    '''
        # Arguments
        - GET `addr`: The address to search for
        # Returns
        Returns a JSON Document with the response of the API call to the API-Adresse
    '''
    if request.method != 'GET':
        return JsonResponse({'error': 'Unauthorized method'}, status=405)
    
    call_url = f'https://api-adresse.data.gouv.fr/search/?q={request.GET.get("addr", "").replace(" ", "+")}&limit=5'

    response = requests.get(call_url)
    return JsonResponse(response.json())

def get_coordinates_of_address(request : HttpRequest) -> JsonResponse:
    '''
        # Arguments
        - GET `addr`: The address to search for
        # Returns
        Returns a JSON Document with {coordinates: [longitude, latitude]} # as specified in the GeoJSON format
    '''
    if request.method != 'GET':
        return JsonResponse({'error': 'Unauthorized method'}, status=405)
    
    call_url = f'https://api-adresse.data.gouv.fr/search/?q={request.GET.get("addr", "").replace(" ", "+")}&limit=1'

    response = requests.get(call_url)
    json_content = response.json()
    if len(json_content['features']) == 0:
        return JsonResponse({'error': 'No result found'}, status=404)
    coordinates = json_content['features'][0]['geometry']['coordinates']
    return JsonResponse({'coordinates': coordinates})
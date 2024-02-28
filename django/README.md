# Detour - Django

## Erreurs GDAL

Installer gdal sous Ubuntu
 - https://mothergeo-py.readthedocs.io/en/latest/development/how-to/gdal-ubuntu-pkg.html
Installer gdal sous Manjaro
 - `yay gdal`

## Endpoints Documentation

- `/address_autocomplete` : API Endpoints to complete the addresses
 - `/address_autocomplete/proxy` : GET PARAM `addr` retruns a JSON as-is from the BAN API
 - `/address_autocomplete/proxy` : GET PARAM `addr` returns a JSON `{coordinates: [long, lat]}`
- `/routing` : Getting itineraries
- `/search` : Getting points
 - `/search/circle` : POST with JSON `{geometry : GeoJSON Feature with point geometry and a propery "radius" in degrees, query_parameters: an internal Query Object}`
 - `/search/polygon` : POST with JSON `{geometry : GeoJSON Feature LineString with a propery "radius" in degrees, query_parameters: an internal Query Object}` 
- `/utils` : Converters, miscelannious
 - `/utils/meters_to_degrees` : GET PARAM `meters` returns a JSON `{meters : float, degrees : float}`

### The Query Object

A JSON document, to be determined later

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
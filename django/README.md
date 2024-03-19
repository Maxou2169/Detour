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

It obeys to the following specification
```json
{
    estimated_duration: {from: #int default 0#, to: #int default 65535#},
    age_category: ["baby", "child", "adult"] | "baby",
    tags: ["restaurant", "hotel", "sport"]
    price: {from: #int default 0#, to: #int default 65535#}
    interest: {from: #float default 0#,to: #float default 1#}
}
```

If `age_category` is a string, it will send every one inferior to it (`"child"` will be converted to `["baby", "senior", "child"]`).
`tags` are a whitelist.
`interest` shall not be proposed to the user, it is simply meant to be used over zooms or things like that.
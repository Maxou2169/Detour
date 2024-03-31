// @ts-nocheck
"use client";
import React, { useState, useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const PointsMapComponent = ({ className, criterias }) => {
  const [latitude, setLatitude] = useState("45.75815078785669");
  const [longitude, setLongitude] = useState("4.831949096155088");

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude);
          setLongitude(position.coords.longitude);
        },
        (error) => {
          console.error("Erreur de géolocalisation :", error);
        }
      );
    } else {
      console.error("La géolocalisation n'est pas prise en charge par ce navigateur.");
    }
  }, []);

  const afficher = (lat, long, i, zoom) => {   

    if (i == undefined) {
      zoom = 13;
      lat = latitude;
      long = longitude;
    }
    const latitudeF = parseFloat(lat);
    const longitudeF = parseFloat(long);

    const map = L.map("map").setView([latitudeF, longitudeF], zoom);

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      minZoom: 10,
      maxZoom: 19,
      attribution:
        '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    const tileSize = 256; // Taille en pixels d'une tuile
    const metersPerPixel = 40075016.686 / 2 ** zoom / tileSize; // Circonférence de la Terre / (2^zoom) / taille de la tuile

    const mapDiameterInMeters = map.getSize().x * metersPerPixel;

    const rad = mapDiameterInMeters / 2;

    map.on("moveend", () => {
      const newCenter = map.getCenter();
      const newCenterLatitude = newCenter.lat;
      const newCenterLongitude = newCenter.lng;
      const newZoom = map.getZoom();

      console.log(
        "Nouvelles coordonnées du centre de la carte :",
        newCenterLatitude,
        newCenterLongitude
      );

      map.remove();
      afficher(newCenterLatitude, newCenterLongitude, 1, newZoom);
    });

    const housingIcon = new L.Icon({
      iconUrl: "https://img.icons8.com/?size=512&id=IaLe47XgEDVM&format=png",
      iconSize: [24, 24],
      iconAnchor: [12, 24],
      popupAnchor: [0, -24],
    });

    let inter;

    switch (map.getZoom()) {
      case 10:
        inter = 0.9;
        break;  
      case 11:
        inter = 0.9;
        break;
      case 12:
        inter = 0.85;
        break;
      case 13:
        inter = 0.85;
        break;
      default:
        inter = 0;
        break;
    }

    const url = process.env.NEXT_PUBLIC_API_URL + `/search_points/`;

    fetch(url, {
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      method: "POST",
      body: JSON.stringify({
        geometry: {
          type: "Point",
          coordinates: [longitudeF, latitudeF],
          properties: {
            radius: rad,
          },
        },
        criterias: criterias,
      }),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Erreur de requête AJAX: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        data.forEach((place) => {
          if(inter != 0) {
            if (place.criterias.numerical_interest >= inter) {
              const marker = L.marker(
                [
                  place.location.coordinates.coordinates[1],
                  place.location.coordinates.coordinates[0],
                ],
                { icon: housingIcon }
              ).addTo(map);
              marker.bindPopup(place.name);
            }
          }
          else {
            const marker = L.marker(
              [
                place.location.coordinates.coordinates[1],
                place.location.coordinates.coordinates[0],
              ],
              { icon: housingIcon }
            ).addTo(map);
            marker.bindPopup(place.name);
          }
        });
      })
      .catch((error) => {
        console.error(error);
      });

    };

  return (
    <div>
      <button id="afficher" onClick={afficher} className={className}>
        Afficher
      </button>
      <div
        id="map"
        className={className}
        style={{ height: "400px", width: "100%" }}
      ></div>
    </div>
  );
};

export default PointsMapComponent;

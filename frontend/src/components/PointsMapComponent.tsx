// @ts-nocheck
"use client";
import React, { useState, useEffect, useRef} from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const PointsMapComponent = ({ className, criterias }) => {
  const [latitude, setLatitude] = useState("45.75815078785669");
  const [longitude, setLongitude] = useState("4.831949096155088");
  const [zoom, setZoom] = useState("13");
  const [avis, setAvis] = useState("1");

  const mapRef = useRef(null);
  const markersRef = useRef([]);

  const handleAvisChange = (event) => {
    const selectedAvis = event.target.value;
    setAvis(selectedAvis); // Met à jour la valeur de avis
  };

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

    const map = L.map("map", {zoomControl: false}).setView([latitude, longitude], zoom); // comme ça on peut le replacer directement à droite
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      minZoom: 10,
      maxZoom: 19,
      attribution:
        '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    L.control.zoom({
      position: 'topright'
    }).addTo(map);

    mapRef.current = map;

    afficher(latitude, longitude, zoom);

    return () => {
      map.remove(); // Supprimer la carte lors du démontage du composant
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return; // Sortie si mapRef.current est null
    
    afficher(latitude, longitude, zoom);
  }, [mapRef.current, criterias, latitude, longitude, zoom]);

  const afficher = (lat, long, zoom) => {
    const map = mapRef.current;
    if (!map) return;

    const latitudeF = parseFloat(lat);
    const longitudeF = parseFloat(long);
    const markers = markersRef.current;
    console.log(markers);
    markersRef.current.forEach(marker => map.removeLayer(marker));
    markersRef.current = [];

    map.on("moveend", () => {
      const newCenter = map.getCenter();
      const newCenterLatitude = newCenter.lat;
      const newCenterLongitude = newCenter.lng;
      const newZoom = map.getZoom();
      setLatitude(newCenterLatitude);
      setLongitude(newCenterLongitude);
      setZoom(newZoom);
    });

    const tileSize = 256; // Taille en pixels d'une tuile
    const metersPerPixel = 40075016.686 / 2 ** zoom / tileSize; // Circonférence de la Terre / (2^zoom) / taille de la tuile

    const mapDiameterInMeters = map.getSize().x * metersPerPixel;

    const rad = mapDiameterInMeters / 2;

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

    let valeurInteret;

    switch (avis) {
      case "5":
        valeurInteret = 0.9;
        break;
      case "4":
        valeurInteret = 0.85;
        break;
      case "3":
        valeurInteret = 0.5;
        break;
      case "2":
        valeurInteret = 0.3;
        break;
      case "1":
        valeurInteret = 0;
        break;
      default:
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
          let housingIcon;
          let interet = place.criterias.numerical_interest;
          let interet_etoile;
            if (interet >= inter && interet >= valeurInteret) {
              switch (true) {
                case interet >= 0.9:
                  housingIcon = new L.Icon({
                    iconUrl: '/s.png',
                    iconSize: [50, 50],
                    iconAnchor: [12, 24],
                    popupAnchor: [0, -24],
                  });
                  interet_etoile = 5;
                  break;
                case (interet >= 0.85 && interet < 0.9):
                  housingIcon = new L.Icon({
                    iconUrl: '/vert.png',
                    iconSize: [50, 50],
                    iconAnchor: [12, 24],
                    popupAnchor: [0, -24],
                  });
                  interet_etoile = 4;
                  break;
                case (interet < 0.85 && interet >= 0.5):
                  housingIcon = new L.Icon({
                    iconUrl: '/jaune.png',
                    iconSize: [50, 50],
                    iconAnchor: [12, 24],
                    popupAnchor: [0, -24],
                  });
                  interet_etoile = 3;
                  break;
                case (interet < 0.5 && interet >= 0.3):
                  housingIcon = new L.Icon({
                    iconUrl: '/orange.png',
                    iconSize: [50, 50],
                    iconAnchor: [12, 24],
                    popupAnchor: [0, -24],
                  });
                  interet_etoile = 2;
                  break;
                case interet < 0.3:
                  housingIcon = new L.Icon({
                    iconUrl: '/rouge.png',
                    iconSize: [50, 50],
                    iconAnchor: [12, 24],
                    popupAnchor: [0, -24],
                  });
                  interet_etoile = 1;
                  break;
                default:
                  // Cas par défaut, si aucun des cas ci-dessus n'est satisfait
                  // Vous pouvez ajouter une action par défaut ici
                  break;
              }
              
              const marker = L.marker(
                [
                  place.location.coordinates.coordinates[1],
                  place.location.coordinates.coordinates[0],
                ],
                { icon: housingIcon }
              ).addTo(map);
              markersRef.current.push(marker);
              let tab = [];
              let daysOfWeekHTML = "";
              let opens;
              let closes;
              let i = 0;

              const daysOfWeekFrench = {
                Monday: "Lundi",
                Tuesday: "Mardi",
                Wednesday: "Mercredi",
                Thursday: "Jeudi",
                Friday: "Vendredi",
                Saturday: "Samedi",
                Sunday: "Dimanche"
              };
  
              // Vérifier si la propriété "dates" existe dans l'objet "place"
            if (place.dates) {

              // Itérer sur chaque objet date dans la liste "dates"
              for (const date of place.dates) {

                if(date.opens != "1970-01-01T00:00:00" && date.closes !="1970-01-01T00:00:00") {
                  opens = date.opens.substring(11, 16); // Extraire '08:00' de '1970-01-01T08:00:00'
                  closes = date.closes.substring(11, 16); // Extraire '19:00' de '1970-01-01T19:00:00'

                  // Vérifier si la propriété "dayOfWeek" existe dans l'objet "date"
                  if (date.dayOfWeek) {
                    // Itérer sur chaque jour de la semaine dans la liste "dayOfWeek"
                    for (const day of date.dayOfWeek) {
                      // Ajouter chaque jour à la chaîne de caractères HTML
                      tab[i] = day;
                      i+=1;
                    }
                    
                  }
                  daysOfWeekHTML += `du ${daysOfWeekFrench[tab[0]]} au ${daysOfWeekFrench[tab[i-1]]} : ${opens} - ${closes} <br>`;
                  let customPopupOptions = {
                    autoPan: false
                  };
                  marker.bindPopup(`<strong>Nom : </strong>${place.name} <br> 
                              <strong>Description : </strong>${place.description} <br>
                              <strong>Horaire : </strong> <br>${daysOfWeekHTML}
                              <strong>Notre note : ${interet_etoile} étoile(s)`,customPopupOptions);
                }
                else {
                  let customPopupOptions = {
                    autoPan: false 
                  };
                  marker.bindPopup(`<strong>Nom : </strong>${place.name} <br> 
                              <strong>Description : </strong>${place.description}<br>
                              <strong>Notre note : ${interet_etoile} étoiles`,customPopupOptions);
                }
            }
          }}
        });
      })
      .catch((error) => {
        console.error(error);
      });

    };

  return (
    <div className="w-full h-full">
      <div
        id="map"
        className={className}
        style={{ height: "100%", width: "100%" }}
      ></div>
    </div>
  );
};

export default PointsMapComponent;

/**
 *       <label htmlFor="avis">Choisissez l&quot;évaluation minimal:</label>
      <select id="avis" name="avis" onChange={handleAvisChange}>
        <option value="1">1</option>
        <option value="2">2</option>
        <option value="3">3</option>
        <option value="4">4</option>
        <option value="5">5</option>
      </select>
 */
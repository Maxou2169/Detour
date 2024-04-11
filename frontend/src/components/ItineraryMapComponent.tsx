// @ts-nocheck
"use client";
import React, { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

const ItineraryMapComponent = ({ className, add, pointCriterias, itineraireCriterias, response }) => {
    const mapRef = useRef(null);

    useEffect(() => {
        const L = require('leaflet');

        const lat_dep = add[0].coordinates[1];
        const long_dep = add[0].coordinates[0];
        const lat_arr = add[add.length - 1].coordinates[1];
        const long_arr = add[add.length - 1].coordinates[0];

        const map = L.map("map").setView([lat_dep, long_dep], 13);
        mapRef.current = map;

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            minZoom: 1,
            maxZoom: 19,
            attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(map);

        const housingIcon = new L.Icon({
            iconUrl: '/s.png',
            iconSize: [50, 50],
            iconAnchor: [12, 24],
            popupAnchor: [0, -24],
          });

          const inter = new L.Icon({
            iconUrl: '/epingle.png',
            iconSize: [50, 50],
            popupAnchor: [0, -24],
          });

          const dep_arr = new L.Icon({
            iconUrl: '/bleu.png',
            iconSize: [75, 75],
            popupAnchor: [0, -24],
          });

        L.marker([lat_dep, long_dep], {
            icon : dep_arr
        }).bindPopup(`<strong> Départ : <br></strong>${add[0].label} </strong>
                    <br> Coordonnées : ${lat_dep}, ${long_dep}`).addTo(map);

        L.marker([lat_arr, long_arr], {
            icon : dep_arr
        }).bindPopup(`<strong> Arrivée : <br></strong>${add[add.length - 1].label} </strong>
        <br> Coordonnées : ${lat_arr}, ${long_arr}`).addTo(map);

        for(let i = 1 ; i < add.length - 1 ; i +=1) {
            if(add[i].coordinates != null) {
                L.circleMarker([add[i].coordinates[1], add[i].coordinates[0]], {
                    fillOpacity: 0.5
                }).bindPopup(`<strong> Etape n°${i} :</strong>
                <br>${add[i].label} </strong>
                <br> Coordonnées : ${add[i].coordinates[1]}, ${add[i].coordinates[0]}`).addTo(map);
            }
        }

        // Mettre à jour la vue de la carte pour inclure les deux points
        const bounds = L.latLngBounds([[lat_dep, long_dep], [lat_arr, long_arr]]);
        map.fitBounds(bounds);

        // Afficher les points d'intérêt
        response.points.forEach((place) => {
            let interet = place.criterias.numerical_interest;
            let interet_etoile;
            switch (true) {
                case interet >= 0.9:
                    interet_etoile = 5;
                    break;
                case (interet >= 0.85 && interet < 0.9):
                    interet_etoile = 4;
                    break;
                case (interet < 0.85 && interet >= 0.5):
                    interet_etoile = 3;
                    break;
                case (interet < 0.5 && interet >= 0.3):
                    interet_etoile = 2;
                    break;
                case interet < 0.3:
                    interet_etoile = 1;
                    break;
                default:
                    break;
            }
            const marker = L.marker(
                [
                    place.location.coordinates.coordinates[1],
                    place.location.coordinates.coordinates[0],
                ],
                { icon: housingIcon }
            ).addTo(map);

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

            if (place.dates) {
                for (const date of place.dates) {
                    if (date.opens != "1970-01-01T00:00:00" && date.closes != "1970-01-01T00:00:00") {
                        opens = date.opens.substring(11, 16);
                        closes = date.closes.substring(11, 16);

                        if (date.dayOfWeek) {
                            for (const day of date.dayOfWeek) {
                                tab[i] = day;
                                i += 1;
                            }
                        }
                        if(interet_etoile === undefined) {
                            interet_etoile = `Non noté`
                        }
                        daysOfWeekHTML += `du ${daysOfWeekFrench[tab[0]]} au ${daysOfWeekFrench[tab[i - 1]]} : ${opens} - ${closes} <br>`;
                        let customPopupOptions = { autoPan: false };
                        marker.bindPopup(`<strong>Nom : </strong>${place.name} <br> 
                        <strong>Description : </strong>${place.description} <br>
                        <strong>Horaire : </strong> <br>${daysOfWeekHTML}
                        <strong>Notre note : ${interet_etoile} étoile(s)`, customPopupOptions);
                    } else {
                        let customPopupOptions = { autoPan: false };
                        marker.bindPopup(`<strong>Nom : </strong>${place.name} <br> 
                        <strong>Description : </strong>${place.description}<br>
                        <strong>Notre note : ${interet_etoile} étoile(s)`, customPopupOptions);
                    }
                }
            }
        });

        // Afficher l'itinéraire
        L.geoJSON(response.itinerary, {
            style: {
                color: 'blue', // couleur de l'itinéraire
                weight: 5, // épaisseur de la ligne
                opacity: 0.7 // opacité de la ligne
            }
        }).addTo(map);

        return () => {
            map.remove(); // Supprimer la carte lors du démontage du composant
        };
    }, [response]); // Exécuter lorsque la liste des adresses ou la réponse change

    return (
        <div
            id="map"
            className={className}
            style={{ height: "100vh", width: "100%" }}
        ></div>
    );
}

export default ItineraryMapComponent;

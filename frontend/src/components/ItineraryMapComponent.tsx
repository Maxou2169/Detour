// @ts-nocheck
"use client";
import React, { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import ShowPointItineraryComponent from "./ShowPointItineraryComponent";
import ReactDOMServer from 'react-dom/server';
import { Address } from "./AutocompleteAddressComponents";

interface ItineraryMapComponentProps {
    className?: string;
    adresses: Address[];
    response: object;
}

const ItineraryMapComponent = ({ className, adresses, response }) => {
    const mapRef = useRef(null);
    const [L, setL] = useState(require('leaflet'));

    // Initialisation de la map
    useEffect(() => {
    }, []);

    // onChange sur response
    useEffect(() => {
        const latStart = response.itinerary.geometry.coordinates[0][0];
        const longStart = response.itinerary.geometry.coordinates[0][1];

        const latEnd = response.itinerary.geometry.coordinates[response.itinerary.geometry.coordinates.length - 1][0];
        const longEnd = response.itinerary.geometry.coordinates[response.itinerary.geometry.coordinates.length - 1][1];
        
        const map = L.map("map").setView([lat_dep, long_dep], 13)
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
        }).bindPopup(`<strong> Départ : <br></strong>${adresses[0].label} </strong>
                    <br> Coordonnées : ${lat_dep}, ${long_dep}`).addTo(map);

        L.marker([lat_arr, long_arr], {
            icon : dep_arr
        }).bindPopup(`<strong> Arrivée : <br></strong>${adresses[adresses.length - 1].label} </strong>
        <br> Coordonnées : ${lat_arr}, ${long_arr}`).addTo(map);

        for(let i = 1 ; i < adresses.length - 1 ; i +=1) {
            if(adresses[i].coordinates != null) {
                L.circleMarker([adresses[i].coordinates[1], adresses[i].coordinates[0]], {
                    fillOpacity: 0.5
                }).bindPopup(`<strong> Etape n°${i} :</strong>
                <br>${adresses[i].label} </strong>
                <br> Coordonnées : ${adresses[i].coordinates[1]}, ${adresses[i].coordinates[0]}`).addTo(map);
            }
        }

        // Mettre à jour la vue de la carte pour inclure les deux points
        const bounds = L.latLngBounds([[lat_dep, long_dep], [lat_arr, long_arr]]);
        map.fitBounds(bounds);

        // Afficher les points d'intérêt
        response.points.forEach((place) => {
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
                        daysOfWeekHTML += `du ${daysOfWeekFrench[tab[0]]} au ${daysOfWeekFrench[tab[i - 1]]} : ${opens} - ${closes} <br>`;
                        let customPopupOptions = { autoPan: false };
                        marker.bindPopup(ReactDOMServer.renderToString(<ShowPointItineraryComponent point={place} />)+`
                              <strong>Horaire : </strong> <br>${daysOfWeekHTML}`, customPopupOptions);
                    } else {
                        let customPopupOptions = { autoPan: false };
                        marker.bindPopup(ReactDOMServer.renderToString(<ShowPointItineraryComponent point={place} />), customPopupOptions);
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

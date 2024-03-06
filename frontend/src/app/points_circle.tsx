// @ts-nocheck
'use client'
import { useState } from "react";
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const PointsCirclesComponent = ({className}) => {
    const [latitude, setLatitude] = useState('45.743022597798166');
    const [longitude, setLongitude] = useState('4.862549288366309');
    const [diametre, setDiametre] = useState('1000');

    const envoyer_click = () => {
        const latitudeF = parseFloat(latitude);
        const longitudeF = parseFloat(longitude);
        const diametreF = parseFloat(diametre);
        const map = L.map('map').setView([latitudeF, longitudeF], 15);

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(map);

        const rad = diametreF/2;

        const circle = L.circle([latitudeF, longitudeF], {
            color: 'blue',
            fillColor: 'blue',
            fillOpacity: 0.2,
            radius: diametreF / 2,
        }).addTo(map);

        const housingIcon = new L.Icon({
            iconUrl: 'https://img.icons8.com/?size=512&id=IaLe47XgEDVM&format=png',
            iconSize: [24, 24],
            iconAnchor: [12, 24],
            popupAnchor: [0, -24],
        })

        const url = process.env.NEXT_PUBLIC_API_URL + 
                    `/search_points/`;
                
        fetch(url,
            {
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                  },
                  method: "POST",
                  body: JSON.stringify({
                    geometry: {
                      type: 'Point',
                      coordinates: [longitudeF, latitudeF],
                      properties: {
                        radius: rad,
                      },
                    },
                    criterias: {},
                  }),
            })
        .then(response => {
            if (!response.ok) {
                throw new Error(`Erreur de requête AJAX: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            data.forEach(place => {
                const marker = L.marker([place.location.coordinates.coordinates[1], place.location.coordinates.coordinates[0]], {icon: housingIcon})
                    .addTo(map);
                marker.bindPopup(place.name);
            });
        })
        .catch(error => {
            console.error(error);
        })

    }

    const handleLatitudeChange = (e) => {
        setLatitude(e.target.value);
      };
    
      const handleLongitudeChange = (e) => {
        setLongitude(e.target.value);
      };
    
      const handleDiametreChange = (e) => {
        setDiametre(e.target.value);
      };

    return(
        <div>
            <label htmlFor="latitude">Latitude:</label>
            <input type="text" id="x" value={latitude} className={className} onChange={handleLatitudeChange} required />

            <br />

            <label htmlFor="longitude">Longitude:</label>
            <input type="text" id="y" value={longitude} className={className} onChange={handleLongitudeChange} required />

            <br />

            <label htmlFor="diametre">Diamètre du Cercle (en mètres):</label>
            <input type="number" id="diametre" value={diametre} className={className} onChange={handleDiametreChange} required />

            <br />

            <button id="envoyer" onClick={envoyer_click} className={className}>Envoyer</button>

            <div id="map" style={{ height: '400px' }}></div>
    </div>
    );

}

export default PointsCirclesComponent;
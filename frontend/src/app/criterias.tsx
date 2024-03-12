// @ts-nocheck
'use client'
import React, { useState } from "react";
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import MultiRangeSlider from "./multiRangeSlider/multiRangeSlider";

const CriteriasComponent = ({ className }) => {

    const [duree, setDuree] = useState({ min: 0, max: 2400 });
    const [categorie, setCategorie] = useState("");
    const [tag, setTag] = useState("");
    const [prix, setPrix] = useState({ min: 0, max: 2400 });

    const [latitude, setLatitude] = useState('45.743022597798166');
    const [longitude, setLongitude] = useState('4.862549288366309');

    const afficher = (lat,long,i,zoom) => {

        if(i == undefined) {
          lat = latitude;
          long = longitude;
          zoom = 13;
        }
        const latitudeF = parseFloat(lat);
        const longitudeF = parseFloat(long);
    
        const map = L.map('map').setView([latitudeF, longitudeF], zoom);
    
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(map);
    
        const tileSize = 256; // Taille en pixels d'une tuile
        const metersPerPixel = 40075016.686 / (2 ** zoom) / tileSize; // Circonférence de la Terre / (2^zoom) / taille de la tuile
    
        const mapDiameterInMeters = map.getSize().x * metersPerPixel;
    
        const rad = mapDiameterInMeters/2;
    
         map.on('moveend', () => {
                const newCenter = map.getCenter();
                const newCenterLatitude = newCenter.lat;
                const newCenterLongitude = newCenter.lng;
                const newZoom = map.getZoom();
    
                console.log('Nouvelles coordonnées du centre de la carte :', newCenterLatitude, newCenterLongitude);
    
                map.remove();
                afficher(newCenterLatitude,newCenterLongitude,1,newZoom);
            });
    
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
                    criterias: {
                        "estimated_duration":{
                            "from": duree.min,
                            "to": duree.max
                        },
                        "age_category": categorie,
                        "tags":  tag,
                        "price":{
                            "from": prix.min,
                            "to": prix.max
                        }
                },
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

    return (
        <div>
            <label htmlFor="duree">Choisissez une duree :</label>
            <MultiRangeSlider id="duree" min={0} max={2400} onChange={({ min, max }) => console.log(`min = ${min}, max = ${max}`)}></MultiRangeSlider>
            <label htmlFor="categorie">Choisissez une catégorie :</label>
                <select id="categorie" name="categorie">
                    <option value="Bébé">Bébé</option>
                    <option value="Adolescent">Adolescent</option>
                    <option value="Adulte">Adulte</option>
                    <option value="Sénior">Sénior</option>                
                </select>
            <label htmlFor="tags">Choisissez un tag : </label>
                <select id="tags">
                    <option value="restaurant">Restaurant</option>
                    <option value="hotel">Hôtel</option>
                    <option value="sport">Sport</option>
                    <option value="panorama">Panorama</option>
                    <option value="historical_landmark">Site historique</option>
                    <option value="museum">Musée</option>
                    <option value="plays_theater">Théâtre</option>
                    <option value="kids_playground">Aire de jeux pour enfants</option>
                </select>
            <br/> 

            <label htmlFor="prix">Choisissez une catégorie :</label>
            <MultiRangeSlider id="prix" min={0} max={2400} onChange={({ min, max }) => console.log(`min = ${min}, max = ${max}`)}></MultiRangeSlider>
        
            <button id="afficher" onClick={afficher} className={className}>Afficher avec critères</button>

        </div>
        
    );
    
}

export default CriteriasComponent;

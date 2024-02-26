function afficher_carte() {
    const $bouton_envoyer = document.querySelector('#envoyer');
    const $coorx = document.querySelector('#x');
    const $coory = document.querySelector('#y');
    const $rad = document.querySelector('#diametre')

    $bouton_envoyer.addEventListener('click', function () {
        const $map = L.map('map').setView([$coorx.value,$coory.value], 13);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo($map);

    const $diametre =  parseFloat(document.querySelector('#diametre').value);

        const $cerlce = L.circle([$coorx.value, $coory.value], {
            color: 'blue',
            fillColor: 'blue',
            fillOpacity: 0.2,
            radius: $diametre / 2,
        }).addTo($map);

    const $radiusInDegrees = ($diametre / 2) / 111000;

    const $marker1 = L.marker([$coorx.value,$coory.value]).addTo($map);
    $marker1.openPopup();

    const $url = `/map_point/request?latitude=${$coorx.value}&longitude=${$coory.value}&radius=${$radiusInDegrees}`

    const $myicon = L.icon({
        iconUrl: $iconUrl,
        iconSize: [24, 24],
        iconAnchor: [12, 24],
        popupAnchor: [0, -24],
    });

    fetch(`${$url}`)
    .then(response => {
        if (!response.ok) {
            throw new Error(`Erreur de requête AJAX: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        data.results.forEach(place => {
            const marker = L.marker([place.location.coordinates.coordinates[0], place.location.coordinates.coordinates[1]],{icon : $myicon})
                .addTo($map);
            marker.bindPopup(place.name);
        });
    })
    .catch(error => {
        console.error(error);
    });
    });

}
afficher_carte();
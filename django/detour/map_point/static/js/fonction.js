function afficher_carte() {
    const $bouton_envoyer = document.querySelector('#envoyer');
    const $coorx = document.querySelector('#x');
    const $coory = document.querySelector('#y');

    $bouton_envoyer.addEventListener('click', function () {
        const $map = L.map('map').setView([$coorx.value,$coory.value], 13);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo($map);

    const $diametre = parseFloat(document.querySelector('#diametre').value);

        const $cerlce = L.circle([$coorx.value, $coory.value], {
            color: 'blue',
            fillColor: 'blue',
            fillOpacity: 0.2,
            radius: $diametre / 2,
        }).addTo($map);

    const $marker1 = L.marker([$coorx.value,$coory.value]).addTo($map);
    $marker1.openPopup();
    })

}
afficher_carte();
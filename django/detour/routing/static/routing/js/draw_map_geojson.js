const $x1 = document.querySelector('#x1');
const $y1 = document.querySelector('#y1');
const $x2 = document.querySelector('#x2');
const $y2 = document.querySelector('#y2');
const $rad = document.querySelector('#radius');

const backend_url = document.querySelector('#__backend_url').href;

const $send_button = document.querySelector('#send');

const $map = L.map('map').setView([$x1.value,$y1.value], 13);

$send_button.addEventListener('click', async () =>{
    const req = await fetch(backend_url + "?" + new URLSearchParams({"start_lat" : $x1.value, "start_long" : $y1.value, "end_lat" : $x2.value, "end_long" : $y2.value, "rad" : $rad.value}))
    const content = await req.json();
    console.log(content);   

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo($map);

    L.geoJSON(content).addTo($map);
});
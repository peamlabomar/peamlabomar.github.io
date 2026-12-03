/* Mapa pequeno com a localização do CEAC (Leaflet + OpenStreetMap). Se não carregar, o endereço e os botões continuam ali. */
(function () {
  var el = document.getElementById('mapa-ceac');
  if (!el) return;
  var CEAC = [-3.943, -38.433];
  var falhou = function () { el.innerHTML = '<p class="sub-t" style="padding:16px">O mapa não carregou agora. Use os botões "Traçar rota" ou "Abrir no mapa".</p>'; };
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(css);
  var js = document.createElement('script'); js.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
  js.onerror = falhou;
  js.onload = function () {
    try {
      var map = L.map(el, { scrollWheelZoom: false, keyboard: false }).setView(CEAC, 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap', maxZoom: 18 }).addTo(map);
      L.marker(CEAC, { title: 'CEAC · sede do PEAM' }).addTo(map).bindTooltip('CEAC · sede do PEAM', { permanent: true, direction: 'top', offset: [-14, -14] });
    } catch (e) { falhou(); }
  };
  document.head.appendChild(js);
})();

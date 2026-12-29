import { SchoolClinic } from '../data/types';

export function buildLeafletHtml(items: SchoolClinic[], selectedId: string | null): string {
  const safeItems = JSON.stringify(
    items.map((item) => ({
      id: item.id,
      name: item.name,
      type: item.type,
      area: item.area,
      city: item.city,
      verified: item.verified,
      lat: item.lat,
      lng: item.lng,
      rating: item.rating,
    }))
  );

  const safeSelected = JSON.stringify(selectedId);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body, #map { width: 100%; height: 100%; background: #EAF2FC; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .leaflet-tile-pane { filter: saturate(0.86) contrast(0.98) brightness(1.02); }
    .pa-pin {
      width: 28px;
      height: 28px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 2.5px solid #FFFFFF;
      box-shadow: 0 3px 10px rgba(23,43,69,0.28);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.15s ease;
    }
    .pa-pin.verified { background: #234F7D; }
    .pa-pin.community { background: #718096; }
    .pa-pin.selected { background: #3979BB; transform: rotate(-45deg) scale(1.18); }
    .pa-pin-inner {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #FFFFFF;
      transform: rotate(45deg);
    }
    .leaflet-popup-content-wrapper {
      border-radius: 14px;
      box-shadow: 0 8px 20px rgba(23,43,69,0.16);
      padding: 2px;
    }
    .leaflet-popup-content {
      margin: 10px 12px;
      font-size: 12px;
      line-height: 1.4;
      color: #172B45;
    }
    .pop-title { font-weight: 700; font-size: 13px; margin-bottom: 2px; }
    .pop-meta { color: #718096; font-size: 11px; }
    .pop-badge {
      display: inline-block;
      margin-top: 5px;
      padding: 2px 7px;
      border-radius: 99px;
      font-size: 10px;
      font-weight: 700;
      background: #E6F4ED;
      color: #257A52;
    }
    .pop-badge.comm { background: #F0F4FA; color: #718096; }
    .leaflet-control-attribution {
      font-size: 9px !important;
      background: rgba(255,255,255,0.82) !important;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    const map = L.map('map', {
      zoomControl: true,
      scrollWheelZoom: true,
      attributionControl: true
    }).setView([23.79, 90.40], 11);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    let currentSelectedId = ${safeSelected};
    let currentItems = ${safeItems};

    function notifyParent(id) {
      const payload = JSON.stringify({ type: 'SELECT_PIN', id: id });
      try {
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(payload);
        } else if (window.parent && window.parent !== window) {
          window.parent.postMessage(payload, '*');
        }
      } catch (e) {}
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function renderPins(items, selectedId, fitBounds) {
      currentItems = items || [];
      currentSelectedId = selectedId;
      layerGroup.clearLayers();

      const coords = [];
      currentItems.forEach((item) => {
        const isSel = item.id === currentSelectedId;
        const cls = isSel ? 'selected' : item.verified ? 'verified' : 'community';
        const icon = L.divIcon({
          className: '',
          html: '<div class="pa-pin ' + cls + '"><div class="pa-pin-inner"></div></div>',
          iconSize: [28, 28],
          iconAnchor: [14, 28],
          popupAnchor: [0, -26]
        });

        const marker = L.marker([item.lat, item.lng], { icon: icon }).addTo(layerGroup);
        const badge = item.verified
          ? '<span class="pop-badge">Verified</span>'
          : '<span class="pop-badge comm">Community</span>';

        marker.bindPopup(
          '<div class="pop-title">' + escapeHtml(item.name) + '</div>' +
          '<div class="pop-meta">' + escapeHtml(item.type) + ' · ' + escapeHtml(item.area) + ', ' + escapeHtml(item.city) + ' · ' + item.rating.toFixed(1) + '★</div>' +
          badge
        );

        marker.on('click', function () {
          currentSelectedId = item.id;
          notifyParent(item.id);
        });

        coords.push([item.lat, item.lng]);
      });

      if (fitBounds && coords.length > 0) {
        if (coords.length === 1) {
          map.setView(coords[0], 14, { animate: true });
        } else {
          const bounds = L.latLngBounds(coords);
          map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
        }
      }
    }

    renderPins(currentItems, currentSelectedId, true);

    window.addEventListener('message', function (event) {
      try {
        const msg = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (msg && msg.type === 'UPDATE_PINS') {
          renderPins(msg.items, msg.selectedId, true);
        }
      } catch (e) {}
    });
  </script>
</body>
</html>`;
}

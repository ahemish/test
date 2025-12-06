import { LIGHTS } from "./lights.js";

const orderedLights = [...LIGHTS].sort((a, b) => a.order - b.order);
const categoryFilter = document.querySelector("#category-filter");
const listEl = document.querySelector("#lights-list");
const routeMeta = document.querySelector("#route-meta");

const map = L.map("map", {
  scrollWheelZoom: true,
  zoomControl: true,
});

const startPoint = orderedLights[0];
map.setView([startPoint.lat, startPoint.lng], 14);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors",
}).addTo(map);

L.control.scale({ position: "bottomleft" }).addTo(map);

const routeCoords = orderedLights.map((stop) => [stop.lat, stop.lng]);
const routeLine = L.polyline(routeCoords, {
  color: "#d7263d",
  weight: 3,
  opacity: 0.85,
  dashArray: "8 8",
}).addTo(map);
map.fitBounds(routeLine.getBounds(), { padding: [30, 30] });

const markerLayer = orderedLights.map((stop) => {
  const marker = L.marker([stop.lat, stop.lng], {
    icon: L.divIcon({
      className: "leaflet-div-icon",
      html: `<div class="marker-pill">${stop.order}</div>`,
    }),
    alt: `${stop.order}. ${stop.name}`,
  });

  marker.bindPopup(buildPopup(stop));
  marker.addTo(map);

  marker.on("popupopen", () => highlightStop(stop.id));
  return { stop, marker };
});

populateFilter();
renderList("all");
updateRouteMeta();

categoryFilter.addEventListener("change", (event) => {
  const value = event.target.value;
  renderList(value);
  updateMarkerStyles(value);
});

function populateFilter() {
  const categories = ["all", ...new Set(orderedLights.map((stop) => stop.category))];
  categoryFilter.innerHTML = categories
    .map((category) => `<option value="${category}">${formatCategory(category)}</option>`)
    .join("");
}

function renderList(category) {
  listEl.innerHTML = "";
  const filteredStops = orderedLights.filter((stop) => category === "all" || stop.category === category);

  if (!filteredStops.length) {
    listEl.innerHTML = `<p>No displays for that filter yet.</p>`;
    return;
  }

  filteredStops.forEach((stop) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "stop";
    button.dataset.id = stop.id;
    button.innerHTML = `
      <span class="stop-order">Stop ${stop.order}</span>
      <span class="stop-name">${stop.name}</span>
      <span class="stop-meta">${stop.neighbourhood} · ${stop.nearestTube}</span>
      <span class="category-pill">${formatCategory(stop.category)}</span>
    `;

    button.addEventListener("click", () => focusStop(stop));
    listEl.appendChild(button);
  });
}

function focusStop(stop) {
  map.flyTo([stop.lat, stop.lng], 16, { duration: 0.6 });
  const layer = markerLayer.find((entry) => entry.stop.id === stop.id);
  layer?.marker.openPopup();
  highlightStop(stop.id);
}

function highlightStop(id) {
  document.querySelectorAll(".stop").forEach((element) => {
    element.classList.toggle("active", element.dataset.id === id);
  });
}

function updateMarkerStyles(category) {
  markerLayer.forEach(({ stop, marker }) => {
    const isMatch = category === "all" || stop.category === category;
    const el = marker.getElement();
    if (el) {
      el.style.opacity = isMatch ? 1 : 0.35;
      el.style.transform = isMatch ? "scale(1)" : "scale(0.8)";
    }
  });
}

function updateRouteMeta() {
  const meters = orderedLights.reduce((distance, stop, index) => {
    if (index === 0) return distance;
    return distance + haversine(orderedLights[index - 1], stop);
  }, 0);

  const kilometres = meters / 1000;
  const minutes = Math.round(meters / 80);
  routeMeta.textContent = `${kilometres.toFixed(1)} km on foot (~${minutes} min) · ${orderedLights.length} stops`;
}

function haversine(a, b) {
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function buildPopup(stop) {
  const highlights = stop.highlights
    .map((item) => `<li>${item}</li>`)
    .join("");

  return `
    <div class="popup">
      <div class="popup-heading">${stop.order}. ${stop.name}</div>
      <p class="popup-copy">${stop.description}</p>
      <ul>${highlights}</ul>
      <div class="popup-meta">
        Lighting: ${stop.lightingHours}<br />
        Season: ${stop.season}<br />
        Nearest Tube: ${stop.nearestTube}
      </div>
      <div class="popup-actions">
        <a href="${stop.website}" target="_blank" rel="noopener noreferrer">Official info ↗</a>
      </div>
    </div>
  `;
}

function formatCategory(category) {
  if (category === "all") return "All displays";
  const map = {
    start: "Starting point",
    flagship: "Flagship store",
    arcade: "Arcade",
    street: "Street",
    square: "Square",
    market: "Market",
  };
  return map[category] ?? category;
}

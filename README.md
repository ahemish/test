# Central London Christmas Lights Walk

This repo contains a tiny, dependency-free web map that plots the main Christmas light displays across central London. The walk is designed to start at Green Park and sweep east toward the Southbank so you can tick off every marquee installation in one evening.

## Quick start

Because the page uses JavaScript modules, open it through a local server rather than the `file://` protocol.

```bash
python3 -m http.server 5173
# then visit http://localhost:5173
```

Any static server (VS Code Live Server, `npx serve`, etc.) works as well.

## What's included

- `index.html` – Layout, header, map container, and sidebar list
- `styles.css` – Simple responsive styling plus Leaflet popup tweaks
- `lights.js` – Ordered dataset of every stop, including metadata for popups
- `app.js` – Leaflet setup, marker rendering, route polyline, filtering, and UI glue

## Editing the route

Open `lights.js` and adjust the array to add, remove, or re-order stops. The map uses the `order` field to draw the polyline and to number the markers, so keep it sequential. Each stop supports:

- `category` – start, flagship, arcade, street, square, or market (used for filtering)
- `highlights` – short bullet points shown in the popup
- `lightingHours`, `season`, `nearestTube`, `website` – extra context for planning your walk

After saving changes, refresh the browser—no build step is required.

## Tech notes

- Built with [Leaflet](https://leafletjs.com/) and OpenStreetMap tiles
- All styling is plain CSS; no bundler or framework is involved
- Haversine math estimates the total walking distance and time in the UI meta card

## Future ideas

- Import live switch-on dates from the West End BID feed when it becomes public
- Offer GPX/GeoJSON export for use in navigation apps
- Toggle energy-saving nights (Oxford Street dims its lights on select weekdays)

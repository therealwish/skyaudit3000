# SkyAudit

SkyAudit is a global civilian safe-passage and active hazard radar prototype. It displays five post-conflict theater scenarios together on a MapLibre map and provides A/B route planning, device GPS, simulated walking, nearest-threat telemetry, and a proximity alarm. The client uses deck.gl for the global risk surface. No paid map key is required.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Use `npm run build` and `npm start` for a production build. The basemap uses the public CARTO Dark Matter style. `/api/uxo-feed` attempts to retrieve ReliefWeb reports and falls back to local feed records; live telemetry can be toggled in the header.

## Safe-passage routing

Select any theater from the Operational Area menu or click a theater cluster on the global map. Click twice inside the theater to set origin A and destination B, or choose **Demo Safe Route** to populate a presentation route. SkyAudit displays the direct path as dashed crimson and the risk-penalized A* path in emerald. The sidebar reports sampled hazard-exposure reduction and route detour; GeoJSON export contains both paths and their calculated exposure values.

The route search uses an eight-neighbor grid. Edge cost is geographic distance multiplied by a risk penalty based on the mean endpoint posterior. Exposure is integrated from posterior values sampled along each path. These are relative model outputs, not calibrated incident probabilities or operational route clearance.

## Active GPS and nearest-threat radar

- **Use Device GPS** starts `navigator.geolocation.watchPosition` with high accuracy and follows browser permission/security requirements.
- **Simulate Field Walk** animates a beacon along the selected direct path using `requestAnimationFrame`, for laptop demos.
- The radar compares the beacon to known scenario points and high-posterior grid cells. It calculates nearest distance using the haversine formula, compass bearing, munition class, and the nearest cell posterior; a red vector connects the beacon to the nearest point.
- Entering the adjustable alarm radius around a modeled threat activates the pulsing HUD and, when unmuted, a Web Audio alert.

## Global theater scenarios and historical context

All five theater heatmaps and record-point layers load simultaneously. The initial camera is zoomed out to show the global clusters. Selecting a theater flies to its center at zoom 12.2. Each grid is 250 m and extends to contain that theater's modeled records plus a 3 km buffer.

**Data provenance:** The geographic scenario points and event coordinates bundled in this prototype are generated fixtures; they are not verified THOR mission records, minefield polygons, or field reports. The links below are references for the displayed historical context, not sources for the fixture coordinates. Replace the fixture data with reviewed, licensed source datasets before using the application for field decisions.

| Theater | Historical context | Reference |
| --- | --- | --- |
| Xiangkhouang, Laos | Cluster-munition contamination and CBU-24 / BLU-26 context | [Cluster Munition Coalition guide](https://www.clusterconvention.org/wp-content/uploads/2016/04/A-Guide-to-Cluster-Munitions.pdf) |
| Burma Valley / Manicaland, Zimbabwe–Mozambique border | Border mine belts, buried anti-personnel mines, and Ploughshare minefields | [Zimbabwe National Mine Action Strategy](https://www.apminebanconvention.org/fileadmin/_APMBC-DOCUMENTS/StatePlans-policies/Zimbabwe_National_Mine_Action_Strategy_2018-2025.pdf); [Landmine Monitor, Zimbabwe](https://icblcmc.org/assets/reports/Landmine-Monitors/1999-Full-Report.pdf#page=122) |
| Cuito Cuanavale, Angola | Civil-war mine contamination and continuing clearance around Cuito Cuanavale | [HALO Trust operations story](https://storymaps.arcgis.com/stories/f09377329909468780a9f8596612a594) |
| Posavina Corridor, Bosnia & Herzegovina | 1992–1995 conflict contamination affecting rural and mountainous communities | [Landmine Monitor country profile](https://the-monitor.org/country-profile/bosnia-and-herzegovina/contamination-land-release-risk-education) |
| Meta Department, Colombia | Mine action areas including Vistahermosa and other Meta municipalities | [Colombia AICMA assigned areas](https://www.accioncontraminas.gov.co/AICMA/desminado/zonas-asignadas-para-desminado-humanitario) |

## Risk model

`src/lib/engine/bayesianRisk.ts` builds a payload-weighted Gaussian prior on the regional grid. Spatial reports update prior odds with a distance-decayed likelihood ratio. A configurable dud-rate prior, local terrain proxy, and village/farmland proximity weight influence the surface. The parameter values and event likelihood ratios are prototype assumptions.

For prior probability `p`, evidence likelihood ratio `LR`, and spatial kernel weight `k`, the update is:

\[
O(H\mid E)=\frac{p}{1-p}\,[1+k(LR-1)],\qquad P(H\mid E)=\frac{O(H\mid E)}{1+O(H\mid E)}
\]

## Data ingestion

CSV imports should contain `longitude`, `latitude`, and optional `type`, `timestamp`, and `note`. GeoJSON FeatureCollections and JSON arrays are also supported. Imported records update the currently selected theater's field feed and posterior grid. Supported report types include `UXO_DETECTED`, `SECTOR_CLEARED`, `DRONE_ANOMALY`, and `CIVILIAN_INCIDENT`.

ReliefWeb titles are shown as report links, but general reports without validated coordinates do not enter spatial inference. The telemetry switch produces region-centered simulated reports on a 15-second poll.

## Code map

- `src/lib/engine/bayesianRisk.ts` — regional grid bounds, spatial prior, and Bayesian updates.
- `src/lib/engine/safePassage.ts` — A* route search and exposure comparison.
- `src/lib/data/theaters.ts` — global theater metadata, source references, and generated fixture geometry.
- `src/app/api/uxo-feed/route.ts` — ReliefWeb query, fallback, and region-centered telemetry.
- `src/components/Dashboard.tsx` — global map, GPS radar, safe routes, import, and export.

## AI tool usage disclosure

SkyAudit was implemented with assistance from OpenAI Codex, an AI coding assistant. Generated code, fixture data, model assumptions, and interface text require human review. AI assistance is not a source of historical or operational field data.

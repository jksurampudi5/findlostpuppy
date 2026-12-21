# Third-Party Notices & Open-Source Licenses

FindLostPuppy incorporates algorithms, architectural concepts, and open-source libraries under their respective licenses:

---

## 1. OpenMotoDash / better-dash

- **Source:** https://github.com/OpenMotoDash/better-dash
- **License:** Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0)
- **Adapted Components in FindLostPuppy:**
  - `src/utils/geoNavigation.ts` — Haversine distance, initial forward bearing, and Web-Mercator scale-bar step calculations adapted from `dash_ui/gpx.py` and `dash_ui/qt_renderer.py`.
  - `src/utils/gpxParser.ts` — GPX 1.0/1.1 parser, cumulative arc-length interpolation, nearest-arc lookup, polyline decimation, and turn-cue lookahead adapted from `dash_ui/gpx.py`.
  - `src/utils/tileMath.ts` — Slippy-map XYZ tile coordinate math and corridor/bbox helpers adapted from `dash_ui/tiles.py`.
  - Navigation HUD & view-mode architecture (`north` / `heading` / `behind`, compass indicator, scale bar, progress bar, stale-fix timeout pattern) adapted from `dash_ui/qt_renderer.py` and `dash_ui/gps_reader.py`.
- **Modifications:** Ported from Python (`PySide6`/`ElementTree`) to TypeScript/React + MapLibre GL JS for browser and Capacitor Android execution, styled for FindLostPuppy's Obsidian Titanium design system. No Royal Enfield authentication credentials, protocol payloads, or K1G binaries were copied.

---

## 2. MapLibre GL JS

- **Package:** `maplibre-gl`
- **License:** BSD-3-Clause (https://github.com/maplibre/maplibre-gl-js/blob/main/LICENSE.txt)

---

## 3. Map Data & Basemap Tiles

- **Vector Basemap Style:** OpenFreeMap (`https://tiles.openfreemap.org/styles/dark`)
- **Map Data:** © OpenStreetMap contributors (ODbL — https://www.openstreetmap.org/copyright)

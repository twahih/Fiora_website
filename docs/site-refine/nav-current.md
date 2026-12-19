# Current Navigation & Orbit Audit
1. Orbit limits: Previously constrained by `setOrbitBoundsForRest` and clamped `OrbitControls` azimuth and polar angles to ±55° yaw.
2. Route mapping: Handled via `parseSpatialHash()` and `nodeToHash()` in `src/data/spatialGraph.ts`.
3. Panel positioning: Calculated via `computeSlabPoses` and rendered through `PhysicalSheetOverlay.tsx` and CSS3D projections.
4. Changes required: The navigation ring config (`src/data/navigationRing.ts`) and `RingNavControls.tsx` are already established. We need to ensure seamless 360° rotation in `SpatialUniverseCanvas.tsx` without angle clamps and fully synchronize ring navigation state with route changes and camera positioning.

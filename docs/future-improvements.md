# Future UI polish

The November 28 globe review called for sharper imagery and smoother rotation. The December redesign added a renderer that uses WebGL when available, responsive NASA textures, manual rotation and pause controls, and reduced-motion support. The map and globe now share observatory and launch-site locations.

## Follow-up checks

- Profile globe rendering on slower physical phones and test touch controls in additional browsers.
- Continue checking provider availability, broadcasts, and archive links before demonstrations.
- Extend the signed-in browser walkthrough across desktop and physical mobile devices.

## Aladin Lite upgrade

The Observatory uses a pinned Aladin Lite v3 viewer with in-place survey changes and a toggle for OpenSky target labels. The original hosted viewer remains available as a fallback. The Stellarium location control requests permission on demand and sends rounded coordinates to Stellarium for the current page session. [Aladin Lite API docs](https://cds-astro.github.io/aladin-lite/)

- Evaluate a SIMBAD overlay for users who want more object labels. Attribute catalogs in the viewer and check how dense they become at wide zoom levels.
- Profile time to first image on physical phones and slow connections. Check how the fallback behaves when WebGL2 or a survey host is unavailable.

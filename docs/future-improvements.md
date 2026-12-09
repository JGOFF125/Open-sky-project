# Future UI polish

The November 28 globe review called for sharper imagery and smoother rotation. The December redesign added a renderer that uses WebGL when available, responsive NASA textures, manual rotation and pause controls, and reduced-motion support. The map and globe now share observatory and launch-site locations.

## Follow-up checks

- Profile globe rendering on slower physical phones and test touch controls in additional browsers.
- Continue checking provider availability, broadcasts, and archive links before demonstrations.
- Extend the signed-in browser walkthrough across desktop and physical mobile devices.

## Aladin Lite upgrade

1. Prototype a version-pinned Aladin Lite v3 instance on a preview branch. Load it only when Aladin is selected and keep the hosted viewer link available during the trial. [Aladin Lite API docs](https://cds-astro.github.io/aladin-lite/)
2. Connect OpenSky's existing target and survey controls to the viewer API. Check that switching surveys in place preserves the current sky position and zoom, and that selecting a target applies its saved coordinates and field of view.
3. Try an optional object-label overlay using a catalog such as SIMBAD. Identify the source of each survey and catalog in the interface.
4. Compare time to first image on desktop and mobile. Test slow connections, missing WebGL, repeated viewer switching, and fallback to the hosted viewer before promoting the upgrade to production.

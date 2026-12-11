# Remon Samir — Portfolio (v5)

A warm plaster room, built in WebGL. Six projects stand in it on plinths;
scrolling walks the camera between them. Everything readable is real DOM text,
so the page works as a plain stacked site when the scene cannot run.

- `index.html` — page structure, copy, and the loader that decides 3D vs flat
- `styles.css` — the flat page (default) and the spatial layout (`html.is-3d`)
- `app.js` — the room: geometry, materials, lights, camera path (lazy-loaded)
- `three.module.min.js` — three.js
- `assets/` — screenshots of live projects, designed panels, link preview

The 3D never blocks the content: `?flat`, `prefers-reduced-motion`, or no WebGL
all serve the same page as a normal stacked site. `?p=0.42` parks the camera at
a scroll position (used for screenshots).

Live: https://remon-samir1.github.io/portfolio/

# Luxury Living Room 3D — Photorealistic Reconstruction

Interactive 3D architectural reconstruction of a modern luxury living room built with React, TypeScript, Vite, Three.js, React Three Fiber, and Drei.

## Features

- **Complete 3D Room Enclosure**: Four walls with architectural thickness, recessed tray ceiling with cove LED lighting and spotlights, large-format glossy porcelain floor tiles with planar reflections, and a full-height daylight window.
- **Detailed Furniture & Feature Wall**:
  - Modular L-shaped beige linen sectional sofa with crowned cushions and six beige/espresso accent pillows.
  - White Carrara marble coffee table on brushed gold tubular framing with glass floral centerpiece, candle, and diffuser.
  - Full TV feature wall featuring a Calacatta marble panel, wall-mounted 65" OLED TV, natural oak vertical slats, 4-door handleless floating credenza with warm LED underglow, and illuminated display shelves.
  - Dual-ring gold & LED modern chandelier, pleated sheer & tied-back taupe curtains, three framed botanical watercolor paintings, textured pile rug, and indoor plants.
- **Interactive 3D Controls**:
  - Orbit, zoom, pan, and touch controls with wall/floor collision bounds.
  - 9 smooth camera presets (`Original Reference View`, `Front View`, `Left View`, `Right View`, `TV Wall Close-up`, `Sofa Close-up`, `Ceiling View`, `Top Plan`, `Complete Room View`).
  - Lighting toggle, furniture/decor visibility toggles, object & PBR material inspector, reference photo comparison, fullscreen mode, and PNG screenshot export.

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Vercel Deployment

```bash
npm run build
```

Deploy directly on **Vercel** using the default Vite framework preset (`Build Command: npm run build`, `Output Directory: dist`).

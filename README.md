# Cell Lattice Telemetry Lab

A browser-based telemetry console for a simulated 14s battery pack. I built it as a front-end exercise in the kind of UI you see next to test hardware: dense readouts, live traces, and a lattice view that makes imbalance easy to spot. There is no backend; telemetry is generated in the browser so the whole thing runs from a static host.

## What it does

- **Live traces:** Pack voltage, bus current, and peak temperature on a shared time axis (SVG paths, toggle series on/off).
- **14s lattice:** Per-cell tiles colored by deviation from the string mean; click a cell to pin voltage and delta.
- **Thermal & spread:** Inlet vs peak temperature and millivolt spread in one glance.
- **Event log:** Rolling bus-style messages (info, warn, fault) driven by the same simulation.

## Stack

**Vite · React 19 · TypeScript · Tailwind CSS v4**

## Run locally

You will need [Node.js](https://nodejs.org) (LTS) and npm.

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

Production build:

```bash
npm run build
npm run preview
```

## Author

**Nvafeomo K. Konneh**

- **Email:** [nvafeomo05@gmail.com](mailto:nvafeomo05@gmail.com)
- **Phone:** 267-461-8268
- **LinkedIn:** [Nvafeomo Konneh](https://www.linkedin.com/in/nvafeomo-konneh-a6a1a9367)

## License

Proprietary. All rights reserved. Not licensed for copying or redistribution without written permission.

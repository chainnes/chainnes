<<<<<<< HEAD
Chainnes

Build with intelligence, automate with purpose.
Solarpunk Creative Tech Studio · Philippines first, then ASEAN
=======
# Chainnes Studio

Build with intelligence. Automate with purpose.

Chainnes is a solarpunk creative tech studio. This repo holds two sites:

- `public/` is the marketing site for [chainnes.com](https://chainnes.com).
- `app/` is Chainnes Studio for [app.chainnes.com](https://app.chainnes.com).
>>>>>>> 703eb33 (Launch Chainnes Studio and a solarpunk marketing site.)

![App Hub

<<<<<<< HEAD
About

Chainnes is an independent solarpunk creative tech studio based in the Philippines. We build repairable, local-first, browser-native tools, spatial maps, and AI automation workflows that help technology and nature coexist harmoniously.
Every tool and client system we ship links four steps into a clear, human-readable pipeline:
text
Location → Live Earth & Ops Data → Visual Map / 3D View → Plain-Language Story
Use code with caution.

Core Principles

• Philippines first, then ASEAN: Designed for real archipelagic constraints—typhoon resilience, barangay-level hazard and heat mapping, intermittent connectivity, and low-spec mobile devices.
• Built to be kept: No black-box enterprise lock-in. We deliver clean documentation, editable workflows, and lightweight code that small teams, NGOs, and communities can own and maintain.
• Intelligence + Purpose: Practical AI, GIS, and automation that eliminate repetitive busywork and surface actionable environmental or operational insights.

Five Niches, Ten Tools


Pillar	Tools & Prototypes	Status
GIS & Remote Sensing
	Earth-Data Chain Builder · CanopyWatch	In Development
AI & Automation
	Eco-Alert Chain Simulator · Fix-or-Upcycle Assistant · Green Desk Agent	Prototype / Roadmap
AR/VR & 3D
	Unfold (3D Exploded-View Lab) · WebAR Balcony Preview · Chainnes AR Tag	Prototype
IoT & Robotics
	AEGIS Sensor & Microgrid Sandbox · Drone Survey Path Planner · Hardin Sensor	In Development
Community & Solarpunk Living
	Civi (Community Resilience Hub) · Cyber Cottage Designer	Live Demo (Civi)


Studio Tech Stack

• Frontend & Web: HTML/Vanilla JS, TypeScript, Astro / Next.js, Tailwind CSS
• GIS & Spatial: MapLibre GL JS, Turf.js, PostGIS, QGIS, Open-Meteo / Sentinel Open Data
• 3D & WebAR: <model-viewer>, Three.js, Blender (.glb optimization)
• Backend, Edge & Data: Cloudflare Pages & Workers, Supabase, Python (FastAPI, GeoPandas)
• AI & Automation: n8n, Gemini API, Ollama, Google Apps Script

Repository Structure

Show Code
Download diagram SVG

Quick Start (Local Development)

1. Clone the repositorybash
git clone https://github.com
cd chainnes
Use code with caution.
2. Configure environment variablesbash
cp .env.example .env
Use code with caution.
3. Run locally
	• For static/browser tools (apps/ or site/), serve directly with any local server or Cloudflare Wrangler:bash
npx wrangler pages dev ./site
Use code with caution.

Work With Chainnes

We partner asynchronously with founders, NGOs, LGUs, and climate-minded businesses to ship focused workflows, dashboards, and interactive web tools in 15 days or less.
• Studio & Inquiries: chainnes.com
• Founder & Creative R&D: charlenecordero.com (@chai.env)
© 2026 Chainnes · Built by Charlene Anne Cordero
=======
```bash
npm install
npm run dev
npm run db:local
npm run dev:app
```

## Prices and limits

Edit `shared/pricing.js`, then run `npm run sync-config`.

## Deploy

The marketing site keeps the existing `chainnes` deploy on `main`.

The app is a separate Cloudflare Pages project named `chainnes-app`. Bind D1 database `chainnes-app` as `DB`, apply `app/migrations`, and attach `app.chainnes.com`.

See `docs/` for setup, architecture, and the walkthrough.
>>>>>>> 703eb33 (Launch Chainnes Studio and a solarpunk marketing site.)
